/**
 * Script Include: IncidentRoutingEngine
 * Client callable: false
 * Accessible from: All application scopes
 *
 * Picks the assignment group for an incident from the u_incident_routing_rule
 * matrix, then picks the least-loaded available agent in that group.
 *
 * Usage:
 *   var result = new IncidentRoutingEngine().route(current);
 *   // result = { group: sys_id|null, user: sys_id|null, rule: sys_id|null, reason: '' }
 */
var IncidentRoutingEngine = Class.create();
IncidentRoutingEngine.prototype = {

    RULE_TABLE: 'u_incident_routing_rule',

    initialize: function () {
        this.fallbackGroup = gs.getProperty('x.routing.fallback_group', '');
        this.assignAgent = gs.getProperty('x.routing.assign_agent', 'true') == 'true';
        this.openStates = gs.getProperty('x.routing.open_states', '1,2,3'); // New, In Progress, On Hold
    },

    /**
     * Main entry point.
     * @param {GlideRecord} inc incident record (current)
     * @returns {Object} routing decision
     */
    route: function (inc) {
        var decision = { group: null, user: null, rule: null, reason: '' };

        var rule = this._findBestRule(inc);
        if (rule) {
            decision.group = rule.groupId;
            decision.rule = rule.ruleId;
            decision.reason = 'Matched routing rule "' + rule.name + '" (score ' + rule.score + ')';
        } else if (this.fallbackGroup) {
            decision.group = this.fallbackGroup;
            decision.reason = 'No routing rule matched; using fallback group';
        } else {
            decision.reason = 'No routing rule matched and no fallback group configured';
            return decision;
        }

        if (this.assignAgent) {
            decision.user = this._leastLoadedAgent(decision.group);
            if (decision.user) {
                decision.reason += '; assigned to least-loaded available agent';
            } else {
                decision.reason += '; no available agent, left with group';
            }
        }
        return decision;
    },

    /**
     * Score every active rule. A blank rule field means "any value".
     * A populated field that does not match disqualifies the rule.
     */
    _findBestRule: function (inc) {
        var ciClass = inc.cmdb_ci.nil() ? '' : inc.cmdb_ci.sys_class_name.toString();
        var best = null;

        var rule = new GlideRecord(this.RULE_TABLE);
        rule.addQuery('u_active', true);
        rule.orderBy('u_order');
        rule.query();

        while (rule.next()) {
            var score = 0;
            var checks = [
                { ruleVal: rule.getValue('u_category'), incVal: inc.getValue('category'), weight: 1 },
                { ruleVal: rule.getValue('u_subcategory'), incVal: inc.getValue('subcategory'), weight: 2 },
                { ruleVal: rule.getValue('u_ci_class'), incVal: ciClass, weight: 3 },
                { ruleVal: rule.getValue('u_location'), incVal: inc.getValue('location'), weight: 2 }
            ];

            var disqualified = false;
            for (var i = 0; i < checks.length; i++) {
                var c = checks[i];
                if (!c.ruleVal) continue;                 // "any"
                if (c.ruleVal == c.incVal) {
                    score += c.weight;
                } else {
                    disqualified = true;
                    break;
                }
            }
            if (disqualified) continue;

            // Rules are ordered by u_order, so a tie keeps the earlier rule.
            if (!best || score > best.score) {
                best = {
                    ruleId: rule.getUniqueValue(),
                    name: rule.getValue('u_name'),
                    groupId: rule.getValue('u_assignment_group'),
                    score: score
                };
            }
        }
        return best;
    },

    /**
     * Active group member marked available (u_available on sys_user)
     * with the fewest open incidents.
     */
    _leastLoadedAgent: function (groupId) {
        var members = [];
        var gm = new GlideRecord('sys_user_grmember');
        gm.addQuery('group', groupId);
        gm.addQuery('user.active', true);
        gm.addQuery('user.u_available', true);
        gm.query();
        while (gm.next()) {
            members.push(gm.getValue('user'));
        }
        if (members.length === 0) return null;

        // Start everyone at zero so agents with no tickets are included.
        var load = {};
        members.forEach(function (m) { load[m] = 0; });

        var ga = new GlideAggregate('incident');
        ga.addQuery('assigned_to', 'IN', members.join(','));
        ga.addQuery('state', 'IN', this.openStates);
        ga.addAggregate('COUNT');
        ga.groupBy('assigned_to');
        ga.query();
        while (ga.next()) {
            load[ga.getValue('assigned_to')] = parseInt(ga.getAggregate('COUNT'), 10);
        }

        var chosen = null;
        var lowest = Number.MAX_VALUE;
        members.forEach(function (m) {
            if (load[m] < lowest) {
                lowest = load[m];
                chosen = m;
            }
        });
        return chosen;
    },

    type: 'IncidentRoutingEngine'
};
