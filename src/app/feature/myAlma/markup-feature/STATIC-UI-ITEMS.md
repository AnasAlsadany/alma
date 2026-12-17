# Markup Configuration - static items and unconfirmed combinations

The Postman collection is the only API contract in the repo. There is no API guide file.
It documents these rule fields: `service_type`, `trip_type`, `supplier`, `airline`,
`fare_class`, `sector` (one string), `markup_type`, `markup_unit`, `amount` (number),
and `exceptions[]` with `exception_category`, `supplier`, `airline`, `fare_class`,
`markup_type`, `markup_unit`, `amount`.

Everything the collection documents is wired. Flat, Range, SAR and Percentage are all
selectable and the selected combination is sent as `markup_type` (`flat` / `range`) and
`markup_unit` (`sar` / `percent`). Nothing is disabled and nothing is greyed out.

## Static: shown in the UI, never sent in a request

| Item | Where it shows | Why it is static |
| --- | --- | --- |
| City | Hotel and Excursion rule table column, `city` | No `city` field anywhere in the collection. The table shows the value if a response carries `city`, otherwise `All`. Never sent. |
| Multi-sector on an exception | Exception SECTOR block: From / To selects, "Add sector", sector pills | The collection's exception object has no sector field at all, and a rule's `sector` is one string. The pills are not sent. The rule-level Sectors select is one value and is sent as `sector`. |
| Provider / Airline / Fair Class / Sectors / Category option lists | Every service form's selects | No endpoint documents these vocabularies. `GET /options` is wired but only the service list is known. |
| `is_active` on create and update | Configuration create | Not in the collection's create body (`name`, `corporate_id`, `rules[]`). Read from the list response only, never written. |
| CORPORATE tab | Eleventh tab on the list page | Not one of the API services. Renders the existing empty state, makes no request, has no edit or delete. |
| `implemented` flag | Service availability | Not documented. A service is treated as implemented unless a response says otherwise. |
| Profile update | none | `PUT /api/markups/{id}` is in the backend guide, not the collection, and the UI has no profile edit action, so nothing calls it. |
| Add rule to an existing profile | none | `POST /api/markups/{id}/rules` is in the backend guide, not the collection. Creating a rule happens only through `POST /api/markups` with `rules[]`. |
| `rules_count` / `is_active` in the sidebar | Configuration list item | Straight from the list response by decision; unverified because the collection has no response examples. |

## Combinations the API does not yet confirm

These are sent, because the keys are documented, but no example in the collection shows
them. Each one needs a backend answer.

1. `markup_type: "range"` on create and on update. The collection only ever shows
   `"flat"`, and it has no range bound fields, so a range rule carries `amount` only.
   Question for the backend: is `range` accepted, and which fields carry the bounds.
2. `markup_unit: "percent"` on create and on update. The collection only ever shows
   `"sar"`. Question: is `percent` accepted, and is `amount` still a plain number.
3. An exception with `markup_type: "range"` or `markup_unit: "percent"`. Same two
   questions, per exception.
4. Any exception sector at all. The exception object has no sector field, so a rule with
   sector pills saves without them. Question: does the exception accept a sector, one or
   several.
