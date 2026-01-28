import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load env vars
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase env vars');
    process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function checkModels() {
    try {
        console.log('Fetching API key from database...');
        const { data, error } = await supabaseAdmin
            .from('ai_config')
            .select('gemini_api_key')
            .single();

        if (error || !data?.gemini_api_key) {
            console.error('Could not find API Key in ai_config table.');
            return;
        }

        const apiKey = data.gemini_api_key;
        console.log('API Key found. Querying Google API for models...');

        // Query v1 models (Stable)
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`);

        if (!response.ok) {
            const errText = await response.text();
            console.error(`API Error ${response.status}:`, errText);
            return;
        }

        const json = await response.json();
        console.log('\nAvailable Models:');
        console.log('-----------------');

        const models = json.models || [];
        const generateModels = models
            .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
            .map(m => m.name.replace('models/', ''));

        console.log(generateModels.join('\n'));
        console.log('-----------------');

    } catch (err) {
        console.error('Script error:', err);
    }
}

checkModels();
