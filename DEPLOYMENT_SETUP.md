# Deployment Setup Guide

Templates are uploaded to the Cloudflare R2 bucket `vibesdk-templates` by the platform's deploy: `bun run deploy` in the `vibezai` repository runs this repository's `deploy_templates.sh`. There is no GitHub Action, so no repository secrets are needed, and there is no separate upload command.

## Requirements

- Python 3 with PyYAML, and Bun, on the machine that deploys
- The deploy's Cloudflare API token (`CLOUDFLARE_API_TOKEN` in `vibezai/.prod.vars`) must be allowed to write to the bucket

## Upload

From the `vibezai` folder:

```bash
bun run deploy
```

Every deploy fetches the latest default branch of this repository into `vibezai/templates`, generates every template that is not switched off (`disabled: true` in its definition) into `build/`, writes `template_catalog.json`, zips each generated template and uploads the zips and the catalog to R2. Today that is `vibezai-starter` alone. A change here is live once it is merged and the platform is deployed. The first-time `bun run setup` runs the same script once.

`vibezai/templates` is a cache: each deploy resets it to the default branch, so nothing edited there is kept. That includes the `bun.lock` files in `definitions/`: every run writes them again from a fresh install and does not read them, so the lock file inside an uploaded zip is the one made during that deploy.

An upload that fails is tried up to three times. If it still fails, the deploy prints "Templates deployment failed, but continuing with main deployment" and goes on, so look for that line.

## Bucket layout

```
vibesdk-templates/
├── template_catalog.json
└── <template-name>.zip
```

## Troubleshooting

- **Authentication error**: the upload runs with `CLOUDFLARE_API_TOKEN` from `vibezai/.prod.vars`; check that the token is valid and may write to R2.
- **Bucket not found**: check the `TEMPLATES_BUCKET` entry in `vibezai/wrangler.jsonc`.
- **Template generation fails**: run `python3 tools/generate_templates.py --clean` in `vibezai/templates` to see the full error.
