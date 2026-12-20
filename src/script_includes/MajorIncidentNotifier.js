/**
 * Script Include: MajorIncidentNotifier
 *
 * Sends a Teams/Slack-style JSON message to an incoming webhook when a
 * Major Incident is accepted. The endpoint comes from a system property, so
 * the same code works for Teams, Slack or a test inspector URL.
 *
 * Properties:
 *   x.mi.webhook_url   – incoming webhook URL
 *   x.mi.webhook_style – "slack" (default) or "teams"
 */
var MajorIncidentNotifier = Class.create();
MajorIncidentNotifier.prototype = {

    initialize: function () {
        this.url = gs.getProperty('x.mi.webhook_url', '');
        this.style = gs.getProperty('x.mi.webhook_style', 'slack');
    },

    notify: function (inc) {
        if (!this.url) {
            gs.warn('[MajorIncidentNotifier] x.mi.webhook_url is empty; nothing sent for ' + inc.number);
            return false;
        }

        var link = gs.getProperty('glide.servlet.uri') + 'incident.do?sys_id=' + inc.getUniqueValue();
        var title = '🚨 Major Incident ' + inc.number + ': ' + inc.short_description;
        var facts = [
            ['Priority', inc.priority.getDisplayValue()],
            ['Service', inc.business_service.getDisplayValue() || '—'],
            ['CI', inc.cmdb_ci.getDisplayValue() || '—'],
            ['Assignment group', inc.assignment_group.getDisplayValue() || '—'],
            ['Opened', inc.opened_at.getDisplayValue()]
        ];

        var body = (this.style == 'teams') ? this._teamsPayload(title, facts, link)
                                            : this._slackPayload(title, facts, link);

        try {
            var rm = new sn_ws.RESTMessageV2();
            rm.setEndpoint(this.url);
            rm.setHttpMethod('post');
            rm.setRequestHeader('Content-Type', 'application/json');
            rm.setRequestBody(JSON.stringify(body));
            rm.executeAsync(); // do not block the user's save
            return true;
        } catch (e) {
            gs.error('[MajorIncidentNotifier] Failed for ' + inc.number + ': ' + e.message);
            return false;
        }
    },

    _slackPayload: function (title, facts, link) {
        var text = facts.map(function (f) { return '*' + f[0] + ':* ' + f[1]; }).join('\n');
        return {
            text: title,
            blocks: [
                { type: 'header', text: { type: 'plain_text', text: title } },
                { type: 'section', text: { type: 'mrkdwn', text: text } },
                { type: 'section', text: { type: 'mrkdwn', text: '<' + link + '|Open in ServiceNow>' } }
            ]
        };
    },

    _teamsPayload: function (title, facts, link) {
        return {
            '@type': 'MessageCard',
            '@context': 'https://schema.org/extensions',
            themeColor: 'D70000',
            summary: title,
            title: title,
            sections: [{
                facts: facts.map(function (f) { return { name: f[0], value: f[1] }; })
            }],
            potentialAction: [{
                '@type': 'OpenUri',
                name: 'Open in ServiceNow',
                targets: [{ os: 'default', uri: link }]
            }]
        };
    },

    type: 'MajorIncidentNotifier'
};
