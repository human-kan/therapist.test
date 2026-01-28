import { supabaseAdmin } from '../config/database.js'

/**
 * Logs an administrative action to the audit trail
 * @param {string} adminId - ID of the admin performing the action
 * @param {string} actionType - 'create', 'update', 'delete', 'active', etc.
 * @param {string} targetType - 'student', 'course', 'module', 'topic', 'content'
 * @param {string} targetId - ID of the item being affected
 * @param {object} details - Any additional context
 */
export const logAdminAction = async (adminId, actionType, targetType, targetId = null, details = {}) => {
    try {
        await supabaseAdmin
            .from('admin_actions_log')
            .insert({
                admin_id: adminId,
                action_type: actionType,
                target_type: targetType,
                target_id: targetId,
                details
            })
    } catch (error) {
        console.error('Logging Error:', error)
    }
}
