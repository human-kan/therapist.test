import { supabaseAdmin } from '../config/database.js'

/**
 * Public: Submit a new access request
 */
export const submitAccessRequest = async (req, res) => {
    try {
        const { full_name, class_name, email, password } = req.body

        if (!full_name || !class_name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' })
        }

        // Check if email already exists in users or pending requests
        const { data: existingUser } = await supabaseAdmin.from('users').select('id').eq('email', email).single()
        if (existingUser) return res.status(400).json({ error: 'Email already registered' })

        const { data: existingReq } = await supabaseAdmin.from('access_requests').select('id').eq('email', email).eq('status', 'pending').single()
        if (existingReq) return res.status(400).json({ error: 'A request for this email is already pending' })

        const { error } = await supabaseAdmin
            .from('access_requests')
            .insert({ full_name, class_name, email, password, status: 'pending' })

        if (error) throw error

        res.status(201).json({ message: 'Access request submitted successfully! Please wait for admin approval.' })
    } catch (error) {
        console.error('Request Access Error:', error)
        res.status(500).json({ error: 'Failed to submit request' })
    }
}

/**
 * Admin: Get all access requests
 */
export const getAccessRequests = async (req, res) => {
    try {
        const { status } = req.query
        let query = supabaseAdmin.from('access_requests').select('*').order('created_at', { ascending: false })

        if (status) query = query.eq('status', status)

        const { data, error } = await query
        if (error) throw error

        res.json({ requests: data })
    } catch (error) {
        console.error('Fetch Requests Error:', error)
        res.status(500).json({ error: 'Failed to fetch requests' })
    }
}

/**
 * Admin: Approve a request
 */
export const approveAccessRequest = async (req, res) => {
    try {
        const { id } = req.params

        // 1. Get request details
        const { data: request, error: fetchErr } = await supabaseAdmin
            .from('access_requests')
            .select('*')
            .eq('id', id)
            .single()

        if (fetchErr || !request) return res.status(404).json({ error: 'Request not found' })
        if (request.status !== 'pending') return res.status(400).json({ error: 'Request already processed' })

        // 2. Create Auth User
        const { data: authData, error: authErr } = await supabaseAdmin.auth.admin.createUser({
            email: request.email,
            password: request.password,
            email_confirm: true,
            user_metadata: { full_name: request.full_name, role: 'student' }
        })

        if (authErr) throw authErr

        // 3. Create Profile in 'users' table
        const { error: dbErr } = await supabaseAdmin
            .from('users')
            .insert({
                id: authData.user.id,
                email: request.email,
                full_name: request.full_name,
                class_name: request.class_name,
                role: 'student',
                status: 'active'
            })

        if (dbErr) {
            await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
            throw dbErr
        }

        // 4. Update request status
        await supabaseAdmin.from('access_requests').update({ status: 'approved' }).eq('id', id)

        res.json({ message: 'Request approved and student account created!' })
    } catch (error) {
        console.error('Approve Request Error:', error)
        res.status(500).json({ error: 'Failed to approve request' })
    }
}

/**
 * Admin: Reject a request
 */
export const rejectAccessRequest = async (req, res) => {
    try {
        const { id } = req.params
        const { error } = await supabaseAdmin
            .from('access_requests')
            .update({ status: 'rejected' })
            .eq('id', id)

        if (error) throw error
        res.json({ message: 'Request rejected' })
    } catch (error) {
        console.error('Reject Request Error:', error)
        res.status(500).json({ error: 'Failed to reject request' })
    }
}
