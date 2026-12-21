/**
 * Fix Script / Background Script: seed demo routing rules on a PDI.
 * Uses the demo groups that ship with a PDI. Safe to run more than once.
 */
(function seedRoutingRules() {

    function groupId(name) {
        var g = new GlideRecord('sys_user_group');
        return g.get('name', name) ? g.getUniqueValue() : '';
    }

    var rules = [
        { name: 'Network – any',            order: 100, category: 'network',  subcategory: '',      ci_class: '',                  group: 'Network' },
        { name: 'Database – DB servers',    order: 200, category: 'database', subcategory: '',      ci_class: 'cmdb_ci_db_instance', group: 'Database' },
        { name: 'Hardware – Linux servers', order: 300, category: 'hardware', subcategory: '',      ci_class: 'cmdb_ci_linux_server', group: 'Hardware' },
        { name: 'Software – email',         order: 400, category: 'software', subcategory: 'email', ci_class: '',                  group: 'Software' },
        { name: 'Inquiry – service desk',   order: 900, category: 'inquiry',  subcategory: '',      ci_class: '',                  group: 'Service Desk' }
    ];

    rules.forEach(function (r) {
        var gr = new GlideRecord('u_incident_routing_rule');
        if (!gr.get('u_name', r.name)) {
            gr.initialize();
            gr.u_name = r.name;
        }
        gr.u_order = r.order;
        gr.u_category = r.category;
        gr.u_subcategory = r.subcategory;
        gr.u_ci_class = r.ci_class;
        gr.u_assignment_group = groupId(r.group);
        gr.u_active = true;
        gr.update(); // insert or update
        gs.info('Routing rule ready: ' + r.name);
    });

    // Mark every member of the demo groups as available.
    var u = new GlideRecord('sys_user');
    u.addQuery('active', true);
    u.addQuery('sys_id', 'IN', getMembers());
    u.query();
    while (u.next()) {
        u.u_available = true;
        u.setWorkflow(false);
        u.update();
    }

    function getMembers() {
        var ids = [];
        var gm = new GlideRecord('sys_user_grmember');
        gm.addQuery('group.name', 'IN', 'Network,Database,Hardware,Software,Service Desk');
        gm.query();
        while (gm.next()) ids.push(gm.getValue('user'));
        return ids.join(',');
    }
})();
