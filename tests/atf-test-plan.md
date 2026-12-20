# ATF test plan

| # | Test | Steps | Expected |
|---|---|---|---|
| 1 | Rule match – CI class | Create incident: category Hardware, CI = a Linux server | Group = Hardware; work note mentions the rule name |
| 2 | Most specific rule wins | Two rules match (category only vs category + CI class) | Rule with CI class is chosen |
| 3 | Mismatch disqualifies | Rule has location = Paris; incident location = London | That rule is not chosen |
| 4 | Fallback group | Incident whose category matches no rule | Group = fallback group from property |
| 5 | Least-loaded agent | Agent A has 3 open incidents, Agent B has 1 | Assigned to B |
| 6 | Unavailable agent skipped | B has `u_available = false` | Assigned to A |
| 7 | Manual group kept | Create incident with group already set | Business rule does not change it |
| 8 | SLA 50% event | P1 incident; move SLA start back by 2 h 1 min | Event `incident.sla.50` in event log |
| 9 | MI webhook | Set `major_incident_state` = accepted | Outbound HTTP log shows a POST to the webhook; work note added |
| 10 | Missing webhook URL | Clear `x.mi.webhook_url`, accept MI | Warning in system log; work note says not sent |

**ATF steps used:** Impersonate · Record Insert · Record Validation · Run Server Side Script (for event log and outbound log checks).
