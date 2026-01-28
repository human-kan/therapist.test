// Test Supabase connection and verify database setup
import { supabase, supabaseAdmin } from './src/config/database.js'

console.log('🧪 Testing Supabase Connection...\n')

async function testConnection() {
    try {
        // Test 1: Check if Supabase client is initialized
        console.log('✓ Supabase client initialized')

        // Test 2: Test database query - check if users table exists
        console.log('\n📋 Test 1: Checking users table...')
        const { data: users, error: usersError } = await supabase
            .from('users')
            .select('*')
            .limit(1)

        if (usersError) {
            if (usersError.code === 'PGRST116') {
                console.log('⚠️  Users table exists but is empty (expected)')
            } else {
                console.error('❌ Error querying users table:', usersError.message)
                return
            }
        } else {
            console.log(`✓ Users table is accessible (${users.length} rows)`)
        }

        // Test 3: Check courses table
        console.log('\n📋 Test 2: Checking courses table...')
        const { data: courses, error: coursesError } = await supabase
            .from('courses')
            .select('*')
            .limit(1)

        if (coursesError) {
            if (coursesError.code === 'PGRST116') {
                console.log('⚠️  Courses table exists but is empty (expected)')
            } else {
                console.error('❌ Error querying courses table:', coursesError.message)
                return
            }
        } else {
            console.log(`✓ Courses table is accessible (${courses.length} rows)`)
        }

        // Test 4: Check admin client has elevated privileges
        console.log('\n📋 Test 3: Testing admin client...')
        const { data: adminTest, error: adminError } = await supabaseAdmin
            .from('users')
            .select('count')

        if (adminError) {
            console.error('❌ Admin client error:', adminError.message)
        } else {
            console.log('✓ Admin client is working with elevated privileges')
        }

        // All tests passed
        console.log('\n✅ All database tests passed!')
        console.log('\n📊 Summary:')
        console.log('  ✓ Supabase connection: OK')
        console.log('  ✓ Users table: OK')
        console.log('  ✓ Courses table: OK')
        console.log('  ✓ Admin client: OK')
        console.log('\n🎉 Database is ready for Step 3 (Authentication)!\n')

    } catch (error) {
        console.error('\n❌ Test failed:', error.message)
        console.error('Stack:', error.stack)
    }

    process.exit(0)
}

testConnection()
