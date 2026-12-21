# Configuration

## Table: `u_incident_routing_rule`

| Field | Type | Notes |
|---|---|---|
| `u_name` | String (100) | Display value |
| `u_order` | Integer | Lower number wins when scores are tied |
| `u_category` | Choice (same choices as `incident.category`) | Blank = any |
| `u_subcategory` | Choice (dependent on category) | Blank = any |
| `u_ci_class` | Table Name | e.g. `cmdb_ci_linux_server`. Blank = any |
| `u_location` | Reference → `cmn_location` | Blank = any |
| `u_assignment_group` | Reference → `sys_user_group` | Mandatory |
| `u_active` | True/False | Default true |

Field added to `sys_user`: `u_available` (True/False). Agents switch it on and off; a scheduled job or an on-call integration could also set it.

## Match weights

| Field | Weight | Why |
|---|---|---|
| CI class | 3 | Most specific signal of who can fix it |
| Subcategory | 2 | |
| Location | 2 | Field teams are often location-based |
| Category | 1 | Broad |

## System properties

| Property | Default | Description |
|---|---|---|
| `x.routing.fallback_group` | *(sys_id of Service Desk)* | Used when no rule matches |
| `x.routing.assign_agent` | `true` | `false` = assign the group only |
| `x.routing.open_states` | `1,2,3` | Incident states counted as workload |
| `x.mi.webhook_url` | *(empty)* | Teams/Slack incoming webhook URL |
| `x.mi.webhook_style` | `slack` | `slack` or `teams` |

## Events (registered in `sysevent_register`)

| Event | Fired by | Parm1 | Parm2 |
|---|---|---|---|
| `incident.sla.50` | SLA Escalation flow | task_sla sys_id | assigned_to |
| `incident.sla.75` | SLA Escalation flow | task_sla sys_id | group manager |
| `incident.sla.100` | SLA Escalation flow | task_sla sys_id | duty manager |
