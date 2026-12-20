/**
 * Business Rule: Incident – Auto Route
 * Table:    incident
 * When:     before, Insert + Update, Order 200
 * Condition: current.assignment_group.nil() && current.active == true
 *
 * Runs before the record is saved, so setting fields does not need
 * current.update().
 */
(function executeRule(current, previous /*null when async*/) {

    var decision = new IncidentRoutingEngine().route(current);

    if (decision.group) {
        current.assignment_group = decision.group;
    }
    if (decision.user && current.assigned_to.nil()) {
        current.assigned_to = decision.user;
    }

    // Audit trail: every routing decision is visible on the incident.
    current.work_notes = '[Auto-routing] ' + decision.reason;

})(current, previous);
