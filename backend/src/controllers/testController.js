import { supabaseAdmin } from '../config/database.js'
import { v4 as uuidv4 } from 'uuid'

// --- ADMIN ACTIONS ---

// Create a new test
export const createTest = async (req, res) => {
    try {
        const adminId = req.user.id
        const { title, description, hours, minutes, target_classes } = req.body
        const file = req.file // Test paper PDF

        const durationMinutes = (parseInt(hours) || 0) * 60 + (parseInt(minutes) || 0)

        if (!title || durationMinutes <= 0 || !file) {
            return res.status(400).json({ error: 'Title, duration (hours/mins), and test paper are required' })
        }

        // Parse target_classes if it comes as a string (from multipart form)
        let parsedClasses = target_classes
        if (typeof target_classes === 'string') {
            try {
                parsedClasses = JSON.parse(target_classes)
            } catch (e) {
                parsedClasses = [target_classes]
            }
        }

        // 1. Upload Test Paper to Supabase Storage
        const fileName = `papers/${uuidv4()}_${file.originalname}`
        const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
            .from('tests')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            })

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('tests')
            .getPublicUrl(fileName)

        // 2. Save to Database
        const { data, error } = await supabaseAdmin
            .from('tests')
            .insert({
                admin_id: adminId,
                title,
                description,
                pdf_url: publicUrl,
                duration_minutes: durationMinutes,
                target_classes: parsedClasses || []
            })
            .select()
            .single()

        if (error) throw error

        res.json({ message: 'Test created successfully', test: data })
    } catch (error) {
        console.error('Create Test Error:', error)
        res.status(500).json({ error: 'Failed to create test' })
    }
}

// Get all tests (Admin)
export const getAdminTests = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('tests')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) throw error
        res.json({ tests: data })
    } catch (error) {
        console.error('Get Admin Tests Error:', error)
        res.status(500).json({ error: 'Failed to fetch tests' })
    }
}

// Get submissions for a specific test (Admin)
export const getTestSubmissions = async (req, res) => {
    try {
        const { testId } = req.params

        // 1. Fetch test details
        const { data: test, error: testError } = await supabaseAdmin
            .from('tests')
            .select('*')
            .eq('id', testId)
            .single()

        if (testError) throw testError

        // 2. Fetch all submissions for this test
        const { data: submissions, error: subError } = await supabaseAdmin
            .from('test_submissions')
            .select(`
                *,
                student:student_id (full_name, email)
            `)
            .eq('test_id', testId)

        if (subError) throw subError

        // 3. Fetch all active students to find who HASN'T submitted
        const { data: allStudents, error: studentError } = await supabaseAdmin
            .from('users')
            .select('id, full_name, email')
            .eq('role', 'student')
            .eq('status', 'active')

        if (studentError) throw studentError

        const submittedIds = new Set(submissions.map(s => s.student_id))
        const pendingStudents = allStudents.filter(s => !submittedIds.has(s.id))

        res.json({
            test,
            submissions: submissions || [],
            pendingStudents: pendingStudents || []
        })
    } catch (error) {
        console.error('Get submissions error:', error)
        res.status(500).json({ error: 'Failed to fetch submissions' })
    }
}

// Grade a submission
export const gradeSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params
        const { score, feedback } = req.body

        if (score === undefined || score < 0 || score > 100) {
            return res.status(400).json({ error: 'Valid score (0-100) is required' })
        }

        const { data, error } = await supabaseAdmin
            .from('test_submissions')
            .update({
                score,
                admin_feedback: feedback,
                updated_at: new Date().toISOString()
            })
            .eq('id', submissionId)
            .select()
            .single()

        if (error) throw error

        res.json({ message: 'Submission graded successfully', submission: data })
    } catch (error) {
        console.error('Grade Submission Error:', error)
        res.status(500).json({ error: 'Failed to grade submission' })
    }
}

// Delete a test
export const deleteTest = async (req, res) => {
    try {
        const { id } = req.params

        // Note: In a production app, we should also delete the PDF from storage
        const { error } = await supabaseAdmin
            .from('tests')
            .delete()
            .eq('id', id)

        if (error) throw error
        res.json({ message: 'Test deleted successfully' })
    } catch (error) {
        console.error('Delete Test Error:', error)
        res.status(500).json({ error: 'Failed to delete test' })
    }
}

// --- STUDENT ACTIONS ---

// Get active tests for student
export const getStudentTests = async (req, res) => {
    try {
        const studentId = req.user.id
        const className = req.user.class_name

        // Fetch tests targeted to student's class
        let query = supabaseAdmin
            .from('tests')
            .select('*')

        if (className) {
            query = query.contains('target_classes', [className])
        }

        const { data: tests, error: testError } = await query
            .order('created_at', { ascending: false })

        if (testError) throw testError

        // Fetch student's submissions to show status
        const { data: submissions, error: subError } = await supabaseAdmin
            .from('test_submissions')
            .select('test_id, submitted_at, is_late, score, admin_feedback')
            .eq('student_id', studentId)

        if (subError) throw subError

        // Merge status
        const testsWithStatus = tests.map(test => {
            const submission = submissions.find(s => s.test_id === test.id)
            return {
                ...test,
                is_submitted: !!submission,
                submitted_at: submission?.submitted_at,
                deadline: new Date(new Date(test.created_at).getTime() + test.duration_minutes * 60000).toISOString(),
                is_late: submission?.is_late,
                score: submission?.score,
                feedback: submission?.admin_feedback
            }
        })

        res.json({ tests: testsWithStatus })
    } catch (error) {
        console.error('Get Student Tests Error:', error)
        res.status(500).json({ error: 'Failed to fetch tests' })
    }
}

// Submit a test
export const submitTest = async (req, res) => {
    try {
        const studentId = req.user.id
        const { testId } = req.params
        const file = req.file // Answer sheet PDF

        if (!file) {
            return res.status(400).json({ error: 'Answer sheet is required' })
        }

        // 1. Fetch test details
        const { data: test, error: testError } = await supabaseAdmin
            .from('tests')
            .select('created_at, duration_minutes')
            .eq('id', testId)
            .single()

        if (testError) throw testError

        // 2. Check if late
        const submittedAt = new Date()
        const deadline = new Date(new Date(test.created_at).getTime() + test.duration_minutes * 60000)
        const isLate = submittedAt > deadline
        let flaggedReason = null

        if (isLate) {
            const diffMs = submittedAt - deadline
            const diffMins = Math.floor(diffMs / 60000)
            flaggedReason = `Submitted ${diffMins} minute(s) late`
        }

        // 3. Upload Answer Sheet
        const fileName = `submissions/${testId}/${studentId}_${uuidv4()}_${file.originalname}`
        const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
            .from('tests')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: true
            })

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('tests')
            .getPublicUrl(fileName)

        // 4. Upsert Submission
        const { data, error } = await supabaseAdmin
            .from('test_submissions')
            .upsert({
                test_id: testId,
                student_id: studentId,
                submission_url: publicUrl,
                submitted_at: submittedAt.toISOString(),
                is_late: isLate,
                flagged_reason: flaggedReason,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'test_id, student_id'
            })
            .select()
            .single()

        if (error) throw error

        res.json({
            message: isLate ? 'Submitted late. Your ID has been flagged.' : 'Submitted successfully',
            submission: data
        })
    } catch (error) {
        console.error('Submit Test Error:', error)
        res.status(500).json({ error: 'Failed to submit test' })
    }
}
