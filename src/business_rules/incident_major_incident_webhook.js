/**
 * Business Rule: Incident – Major Incident Webhook
 * Table:    incident
 * When:     after, Update, Order 1000
 * Condition: current.major_incident_state.changesTo('accepted')
 *
 * Requires the Major Incident Management plugin (com.snc.incident.mim),
 * which adds the major_incident_state field.
 */
(function executeRule(current, previous) {

    var sent = new MajorIncidentNotifier().notify(current);

    // An after rule must not call current.update() on the same record in the
    // same transaction, so the audit note is written through a separate record.
    var note = new GlideRecord('incident');
    if (note.get(current.getUniqueValue())) {
        note.work_notes = sent ? '[MI webhook] Bridge channel notified.'
                               : '[MI webhook] Notification NOT sent – check x.mi.webhook_url.';
        note.setWorkflow(false); // do not re-trigger business rules
        note.update();
    }

})(current, previous);
