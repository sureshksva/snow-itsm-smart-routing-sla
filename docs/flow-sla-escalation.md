# Flow: SLA Escalation – 50/75/100

Built in Flow Designer as a copy of the out-of-box **Default SLA Flow**, using the **SLA Percentage Timer** flow action.

```mermaid
sequenceDiagram
    participant SLA as task_sla
    participant Flow as SLA Escalation flow
    participant N as Notifications
    SLA->>Flow: SLA starts (flow attached to SLA Definition)
    Flow->>Flow: SLA Percentage Timer (50%)
    Flow->>N: Fire event incident.sla.50 → assignee
    Flow->>Flow: SLA Percentage Timer (75%)
    Flow->>N: Fire event incident.sla.75 → group manager
    Flow->>Flow: SLA Percentage Timer (100%)
    Flow->>N: Fire event incident.sla.100 → duty manager
    Flow->>SLA: Add work note "SLA breached" on parent task
```

## Steps

| # | Action | Inputs |
|---|---|---|
| 1 | **SLA Percentage Timer** | Percentage: `50`, SLA record: Trigger ▸ Task SLA |
| 2 | **Log / Fire Event** | Event: `incident.sla.50`, Record: Task SLA ▸ Task, Parm2: Task ▸ Assigned to |
| 3 | **SLA Percentage Timer** | Percentage: `75` |
| 4 | **Fire Event** | Event: `incident.sla.75`, Parm2: Task ▸ Assignment group ▸ Manager |
| 5 | **SLA Percentage Timer** | Percentage: `100` |
| 6 | **Fire Event** | Event: `incident.sla.100`, Parm2: duty manager (from an on-call lookup or a property) |
| 7 | **Update Record** | Task ▸ Work notes: "SLA *{{name}}* breached at {{now}}" |

## Why a flow and not scheduled jobs

The SLA Percentage Timer **respects pause time and the SLA's schedule**. A 3-business-day SLA therefore escalates at the correct business-hours point, and a scheduled job doing date math would get that wrong.
