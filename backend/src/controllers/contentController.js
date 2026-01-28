import { supabaseAdmin } from '../config/database.js'
import { v4 as uuidv4 } from 'uuid' // Ensure you have uuid installed or use crypto
// If uuid is not installed, we can use a simple timestamp+random string generator or relying on originalname with cleanup

const generateFileName = (originalname) => {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 10000)
    const cleanName = originalname.replace(/[^a-zA-Z0-9.]/g, '_')
    return `${timestamp}_${random}_${cleanName}`
}

// --- COURSES (SUBJECTS) ---
// Terminology Mapping:
// UI "Subject" -> DB "courses"
// UI "Chapter" -> DB "modules"
// UI "Lecture" -> DB "topics" 

export const createCourse = async (req, res) => {
    try {
        const { title, description, price, thumbnail_url, target_classes } = req.body
        const created_by = req.user.id

        if (!title) {
            return res.status(400).json({ message: 'Subject title is required' })
        }

        const { data, error } = await supabaseAdmin
            .from('courses')
            .insert({
                title,
                description,
                price,
                thumbnail_url,
                created_by,
                status: 'draft',
                target_classes: target_classes || []
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json({ message: 'Subject created successfully', course: data })
    } catch (error) {
        console.error('Create Course Error:', error)
        res.status(500).json({ error: 'Failed to create subject' })
    }
}

export const getCourses = async (req, res) => {
    try {
        let query = supabaseAdmin
            .from('courses')
            .select('*')

        // If student, filter by their class
        if (req.user.role === 'student') {
            const className = req.user.class_name
            if (className) {
                // Return courses where target_classes contains the student's class
                // We use 'cs' (contains) or 'overlaps' (&&) for arrays
                query = query.contains('target_classes', [className])
            }
        }

        const { data, error } = await query
            .order('created_at', { ascending: false })

        if (error) throw error

        res.json({ courses: data })
    } catch (error) {
        console.error('Get Courses Error:', error)
        res.status(500).json({ error: 'Failed to fetch subjects' })
    }
}

// --- MODULES (CHAPTERS) ---

export const createModule = async (req, res) => {
    try {
        const { courseId } = req.params
        const { title, description, order_index } = req.body

        if (!title || !courseId) {
            return res.status(400).json({ message: 'Chapter title and Subject ID are required' })
        }

        const { data, error } = await supabaseAdmin
            .from('modules')
            .insert({
                title,
                description,
                course_id: courseId,
                display_order: order_index || 0
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json({ message: 'Chapter created', module: data })
    } catch (error) {
        console.error('Create Module Error:', error)
        res.status(500).json({ error: 'Failed to create chapter' })
    }
}

export const getModules = async (req, res) => {
    try {
        const { courseId } = req.params

        const { data, error } = await supabaseAdmin
            .from('modules')
            .select(`
                *,
                topics (
                    *,
                    content (*)
                )
            `)
            .eq('course_id', courseId)
            .order('display_order', { ascending: true })

        if (error) throw error

        // Sort topics by display_order manually
        data.forEach(module => {
            if (module.topics) {
                module.topics.sort((a, b) => a.display_order - b.display_order)
            }
        })

        res.json({ modules: data })
    } catch (error) {
        console.error('Get Modules Error:', error)
        res.status(500).json({ error: 'Failed to fetch chapters' })
    }
}

// --- TOPICS (LECTURES) ---

export const createTopic = async (req, res) => {
    try {
        const { moduleId } = req.params
        const { title, description, order_index } = req.body

        if (!title || !moduleId) {
            return res.status(400).json({ message: 'Lecture title and Chapter ID are required' })
        }

        const { data, error } = await supabaseAdmin
            .from('topics')
            .insert({
                title,
                description,
                module_id: moduleId,
                display_order: order_index || 0
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json({ message: 'Lecture created', topic: data })
    } catch (error) {
        console.error('Create Topic Error:', error)
        res.status(500).json({ error: 'Failed to create lecture' })
    }
}

export const updateItem = async (req, res) => {
    try {
        const { type, id } = req.params
        const { title, description, status } = req.body

        if (!['courses', 'modules', 'topics'].includes(type)) {
            return res.status(400).json({ message: 'Invalid item type' })
        }

        const updateData = { updated_at: new Date() }
        if (title !== undefined) updateData.title = title
        if (description !== undefined) updateData.description = description
        if (status !== undefined) updateData.status = status

        const { data, error } = await supabaseAdmin
            .from(type)
            .update(updateData)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error

        res.json({ message: 'Item updated', item: data })
    } catch (error) {
        console.error('Update Error:', error)
        res.status(500).json({ error: 'Failed to update item' })
    }
}

export const uploadContent = async (req, res) => {
    try {
        const { topicId } = req.params
        const file = req.file

        if (!file) {
            return res.status(400).json({ message: 'No file uploaded' })
        }

        if (!topicId) {
            return res.status(400).json({ message: 'Topic ID is required' })
        }

        // 1. Determine Content Type
        let contentType = 'pdf'
        if (file.mimetype.startsWith('video/')) {
            contentType = 'video'
        }

        // 2. Upload to Supabase Storage
        // Ensure bucket exists
        const { data: buckets } = await supabaseAdmin.storage.listBuckets()
        const contentBucket = buckets?.find(b => b.name === 'content')

        if (!contentBucket) {
            console.log('Creating "content" storage bucket...')
            const { error: createBucketError } = await supabaseAdmin.storage.createBucket('content', {
                public: true,
                fileSizeLimit: 524288000 // 500MB
            })
            if (createBucketError) {
                console.error('Failed to create bucket:', createBucketError)
                // Continue and let upload fail if it must, but log it
            }
        }

        const fileName = generateFileName(file.originalname)
        const filePath = `${contentType}s/${topicId}/${fileName}`

        const { data: uploadData, error: uploadError } = await supabaseAdmin
            .storage
            .from('content')
            .upload(filePath, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            })

        if (uploadError) {
            console.error('Supabase Upload Error:', uploadError)
            return res.status(500).json({ error: 'Failed to upload file to storage' })
        }

        // 3. Get Public URL
        const { data: publicUrlData } = supabaseAdmin
            .storage
            .from('content')
            .getPublicUrl(filePath)

        const fileUrl = publicUrlData.publicUrl

        // 4. Create Content Record in Database
        const { data: contentData, error: dbError } = await supabaseAdmin
            .from('content')
            .insert({
                title: file.originalname, // Default title to filename
                topic_id: topicId,
                content_type: contentType,
                file_url: fileUrl,
                file_size: file.size,
                status: 'active'
            })
            .select()
            .single()

        if (dbError) {
            // Cleanup: If DB insert fails, try to delete the uploaded file (optional but good practice)
            await supabaseAdmin.storage.from('content').remove([filePath])
            throw dbError
        }

        res.status(201).json({ message: 'Content uploaded successfully', content: contentData })

    } catch (error) {
        console.error('Upload Content Error:', error)
        res.status(500).json({ error: 'Failed to process content upload' })
    }
}

export const addContentUrl = async (req, res) => {
    try {
        const { topicId } = req.params
        const { title, url, type } = req.body

        if (!topicId || !title || !url || !type) {
            return res.status(400).json({ message: 'Missing required fields' })
        }

        // Basic URL validation
        try {
            new URL(url)
        } catch (_) {
            return res.status(400).json({ message: 'Invalid URL format' })
        }

        const { data, error } = await supabaseAdmin
            .from('content')
            .insert({
                title,
                topic_id: topicId,
                content_type: type, // 'video' or 'pdf' (though PDF usually uploaded, links technically valid)
                file_url: url,
                file_size: 0, // No file size for links
                status: 'active'
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json({ message: 'Content link added successfully', content: data })

    } catch (error) {
        console.error('Add Content URL Error:', error)
        res.status(500).json({ error: 'Failed to add content link' })
    }
}

// Manual Cascade Delete Helper
const deleteCourseRecursively = async (courseId) => {
    // 1. Get all modules
    const { data: modules } = await supabaseAdmin.from('modules').select('id').eq('course_id', courseId)
    const moduleIds = modules ? modules.map(m => m.id) : []

    if (moduleIds.length > 0) {
        // 2. Get all topics for these modules
        const { data: topics } = await supabaseAdmin.from('topics').select('id').in('module_id', moduleIds)
        const topicIds = topics ? topics.map(t => t.id) : []

        // 3. Delete topics (Content would be here too if implemented)
        if (topicIds.length > 0) {
            await supabaseAdmin.from('topics').delete().in('id', topicIds)
        }

        // 4. Delete modules
        await supabaseAdmin.from('modules').delete().in('id', moduleIds)
    }

    // 5. Delete course
    const { error } = await supabaseAdmin.from('courses').delete().eq('id', courseId)
    if (error) throw error
}

const deleteModuleRecursively = async (moduleId) => {
    // 1. Get all topics
    const { data: topics } = await supabaseAdmin.from('topics').select('id').eq('module_id', moduleId)
    const topicIds = topics ? topics.map(t => t.id) : []

    // 2. Delete topics
    if (topicIds.length > 0) {
        await supabaseAdmin.from('topics').delete().in('id', topicIds)
    }

    // 3. Delete module
    const { error } = await supabaseAdmin.from('modules').delete().eq('id', moduleId)
    if (error) throw error
}

export const deleteItem = async (req, res) => {
    try {
        const { type, id } = req.params

        // Manually handle content file deletion from Supabase Storage logic if needed
        // For now, straightforward DB deletion is okay, but ideal to leave a TODO

        if (!['courses', 'modules', 'topics', 'content'].includes(type)) {
            return res.status(400).json({ message: 'Invalid item type' })
        }

        // Manual Cascade Logic
        if (type === 'courses') {
            await deleteCourseRecursively(id)
        } else if (type === 'modules') {
            await deleteModuleRecursively(id)
        } else {
            // Topics or Content
            const { error } = await supabaseAdmin.from(type).delete().eq('id', id)
            if (error) throw error
        }

        res.json({ message: `${type.slice(0, -1)} deleted successfully` })
    } catch (error) {
        console.error('Delete Error:', error)
        res.status(500).json({ error: 'Failed to delete item. Check server logs.' })
    }
}
