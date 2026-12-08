# frshlabs-lab

WordPress plugin for the FrshLabs "lab" home page (frshlabs.co).

## Try it live

Open a fresh WordPress in your browser with Contact Form 7 and the latest plugin from `main`:

https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/Frshlabs-dev/frshlabs-lab/main/blueprint.json

It loads signed in as `admin`. Form submissions show up under **Lab Requests** in wp-admin (mail is stubbed in Playground).

## Install on a site

Zip the `frshlabs-lab/` folder and upload it under Plugins → Add New → Upload. Install Contact Form 7 for the intake form (the plugin creates the form on first load).

The hero footage and frame sheets live in `media/` and load from jsDelivr when the plugin copy here runs without them; the release zip bundles them.

Credits for footage, audio and voices: `frshlabs-lab/assets/video/CREDITS.txt`.
