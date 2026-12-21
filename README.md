# Smart Incident Routing & SLA Escalation

![ServiceNow](https://img.shields.io/badge/ServiceNow-ITSM-62d84e?style=flat-square)
![Flow Designer](https://img.shields.io/badge/Flow_Designer-SLA_Escalation-1f6feb?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)

Incidents are routed automatically to the **right assignment group and the least-loaded available agent**, based on category, CI and location. SLA escalations go out at **50%, 75% and 100%** of the SLA. When a Major Incident is accepted, a **Teams/Slack-style webhook notification** is sent.

> Built on a ServiceNow Personal Developer Instance (PDI) with generic demo data. It contains no client code or data.

---

## 🎯 Business problem

On manual triage, the service desk spends time reading each ticket and choosing a group, tickets bounce between groups, and SLAs breach without anyone noticing. This app:

- removes manual triage for incidents that match a routing rule
- spreads work evenly across available agents
- warns the assignee, the group manager and the duty manager before an SLA breaches
- tells the incident bridge channel as soon as a Major Incident is accepted

## 🏗️ Architecture

```mermaid
flowchart LR
    A[Incident created / updated] --> B{Assignment group empty?}
    B -- yes --> C[IncidentRoutingEngine<br/>Script Include]
    C --> D[(u_incident_routing_rule)]
    C --> E[Least-loaded available<br/>group member]
    E --> F[Incident assigned]
    F --> G[SLA attached<br/>task_sla]
    G --> H[Flow: SLA Escalation<br/>SLA Percentage Timer]
    H -->|50%| I[Notify assignee]
    H -->|75%| J[Notify group manager]
    H -->|100%| K[Notify duty manager +<br/>raise priority work note]
    F --> L{Major Incident accepted?}
    L -- yes --> M[MajorIncidentNotifier<br/>RESTMessageV2 → webhook]
```

## 🧩 Components

| Type | Name | Purpose |
|---|---|---|
| Table | `u_incident_routing_rule` | Routing matrix: category / subcategory / CI class / location → assignment group, with an order field |
| Script Include | [`IncidentRoutingEngine`](src/script_includes/IncidentRoutingEngine.js) | Finds the best matching rule and the least-loaded available agent |
| Business Rule | [`Incident – Auto Route`](src/business_rules/incident_auto_route.js) | *before insert/update*; calls the engine when the group is empty |
| Script Include | [`MajorIncidentNotifier`](src/script_includes/MajorIncidentNotifier.js) | Builds and sends the webhook payload (async) |
| Business Rule | [`Incident – Major Incident Webhook`](src/business_rules/incident_major_incident_webhook.js) | *after update*; fires when `major_incident_state` changes to `accepted` |
| SLA Definitions | P1–P4 Resolution, P1–P2 Response | See [docs/sla-definitions.md](docs/sla-definitions.md) |
| Flow | `SLA Escalation – 50/75/100` | See [docs/flow-sla-escalation.md](docs/flow-sla-escalation.md) |
| Notifications | `incident.sla.50`, `incident.sla.75`, `incident.sla.100` | Triggered by events from the flow |
| System Properties | `x.routing.*`, `x.mi.*` | See [docs/configuration.md](docs/configuration.md) |

## 🔀 Routing logic

1. Load active routing rules ordered by `u_order`.
2. Score each rule: the more fields match (category, subcategory, CI class, location), the higher the score. A blank field on the rule means "any".
3. Choose the highest-scoring rule, or the lowest `u_order` when scores are tied.
4. Inside the chosen group, choose the active member who is **marked available** and has the **fewest open incidents**.
5. If no rule matches, the incident goes to the fallback group (system property). Every decision is written to the work notes so it can be audited.

## 📦 Install

**Option 1 – Update set (recommended)**
1. Download the XML from [`update-set/`](update-set).
2. In your instance: **System Update Sets ▸ Retrieved Update Sets ▸ Import Update Set from XML**, then **Preview** and **Commit**.
3. Run the Fix Script **Seed demo routing rules** (System Definition ▸ Fix Scripts ▸ open ▸ *Run Fix Script*).
4. Set `x.mi.webhook_url` to your Teams/Slack webhook, or a test URL from webhook.site.

**Option 2 – Build from source:** create the records listed under *Components* using the code in [`src/`](src). The table definition is in [docs/configuration.md](docs/configuration.md).

**Manual step in both cases:** the SLA escalation flow is built in Flow Designer, following [docs/flow-sla-escalation.md](docs/flow-sla-escalation.md).

## ✅ Testing

The ATF test plan is in [tests/atf-test-plan.md](tests/atf-test-plan.md). It covers rule matching, load balancing, the fallback group, SLA escalation timing and the webhook trigger.

## 📸 Screenshots

<!-- Add the PNGs to docs/screenshots/, then remove this comment line and the closing one below.
| Routing rules | Auto-assigned incident | SLA escalation flow |
|---|---|---|
| ![rules](docs/screenshots/routing-rules.png) | ![incident](docs/screenshots/incident-assigned.png) | ![flow](docs/screenshots/sla-flow.png) |
-->
Screenshots of the PDI build are in [docs/screenshots](docs/screenshots).

## 🛠️ Skills shown

Business Rules · Script Includes · GlideRecord / GlideAggregate · Flow Designer · SLA Definitions · Events & Notifications · RESTMessageV2 · System Properties · ATF

---
**Author:** [Suresh Kumar](https://github.com/sureshksva) · Lead ServiceNow Architect
