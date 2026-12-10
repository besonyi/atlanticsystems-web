# Forms post to the main domain, and the admin lives on cms.

The Payload admin runs at `cms.atlanticsystems.eu`. The public forms (enquiry, incident report, application) post to `atlanticsystems.eu/api/forms/*`, and Caddy passes these on to Payload. The public pages never reveal the admin's address, and the browser needs no cross-domain (CORS) setup. Only the form endpoints are passed through; the admin and the rest of Payload's API stay on `cms.`.
