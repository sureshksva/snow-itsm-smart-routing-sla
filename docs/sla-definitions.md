# SLA definitions

| Name | Type | Duration | Schedule | Start condition | Stop condition | Pause condition |
|---|---|---|---|---|---|---|
| P1 Response | SLA | 15 min | 24x7 | Priority = 1 | Assigned to is not empty | — |
| P1 Resolution | SLA | 4 h | 24x7 | Priority = 1 | State = Resolved | State = On Hold |
| P2 Response | SLA | 30 min | 24x7 | Priority = 2 | Assigned to is not empty | — |
| P2 Resolution | SLA | 8 h | 24x7 | Priority = 2 | State = Resolved | State = On Hold |
| P3 Resolution | SLA | 3 business days | 8-5 weekdays | Priority = 3 | State = Resolved | State = On Hold |
| P4 Resolution | SLA | 5 business days | 8-5 weekdays | Priority = 4 | State = Resolved | State = On Hold |

**Retroactive start** is on for the resolution SLAs, so when priority changes the SLA counts from when the incident was opened.

**Flow:** every definition uses `SLA Escalation – 50/75/100` instead of the default SLA flow.

## Design notes

- Response SLAs stop on assignment. Auto-routing usually meets them in seconds, and the PA dashboard (project 7) shows that improvement.
- Pausing on On Hold is limited by the On Hold reason, so "Awaiting Caller" pauses but "Awaiting Vendor" does not. That stops On Hold being used to hide breaches.
