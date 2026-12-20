# EVT Viewer: user guide

EVT (Edition Visualization Technology) lets you publish interactive digital editions based on TEI-encoded texts. This guide describes how to use a ready-to-run EVT release package; you do not need to install Node.js or edit the source code.

For detailed configuration options, see the [EVT Wiki](https://github.com/evt-project/evt-viewer-angular/wiki). The package version is shown on the [GitHub releases page](https://github.com/evt-project/evt-viewer-angular/releases).

## 1. Download and open EVT

1. Download a release archive from [GitHub Releases](https://github.com/evt-project/evt-viewer-angular/releases) and extract it to a folder on your computer.
2. Serve that folder over HTTP or HTTPS. Browsers generally block the file access EVT needs when you open `index.html` directly with a `file://` URL; do not disable browser security to work around this.
3. For a quick local preview, open a terminal in the extracted folder and run:

   ```sh
   python -m http.server 8000
   ```

   Then open [http://localhost:8000](http://localhost:8000) in your browser. Keep the terminal running while you use the edition. If Python is not installed, use another local static web server.

To publish the edition, upload the extracted package and its configured edition resources to a web server that can serve static files over HTTP or HTTPS.

## 2. Add your edition files

Configuration is stored under `assets/config/`. Place edition resources under `assets/data/` (create the directory if it is not present). You can organize text, images, and other resources in subfolders; the paths are set in the configuration, so the suggested layout is not mandatory.

The default configuration expects the edition's TEI/XML file at `assets/data/saba.xml`. Replace that example path with the path to your own file, or add your files under `assets/data/` and update the configuration to match.

## 3. Configure the edition

Start with `assets/config/config.yaml`. It is the main configuration file and includes the edition title, interface settings, text sources, and resource paths. In particular, update `editionTextSourcesConfig` to point to your main TEI/XML document and any additional sources. Paths such as `assets/data/my-edition.xml` are relative to the root of the extracted package.

Editorial conventions, which control the display of encoded phenomena such as additions and deletions, are configured in `assets/config/editorial_conventions_config.yaml`. The main configuration can point to a different editorial conventions file if needed.

For available options and examples, consult the [Configuration Wiki](https://github.com/evt-project/evt-viewer-angular/wiki/Configuration), including [Edition Configuration](https://github.com/evt-project/evt-viewer-angular/wiki/Edition-Configuration), [File Configuration](https://github.com/evt-project/evt-viewer-angular/wiki/File-Configuration), [UI Configuration](https://github.com/evt-project/evt-viewer-angular/wiki/Ui-Configuration), and [Editorial Conventions Configuration](https://github.com/evt-project/evt-viewer-angular/wiki/Editorial-Conventions-Configuration).

## 4. Customize styles

You can add CSS rules for your edition in `assets/config/custom-styles.css`. Use the editorial conventions configuration when you need edition-level-specific layouts for editorial phenomena.

## 5. Troubleshooting

- If the page does not load, make sure you are accessing it through the local or hosted HTTP/HTTPS address, not by opening `index.html` as a local file.
- If text or images are missing, check that the corresponding paths in `assets/config/config.yaml` match the filenames and folders in the extracted package.
- If you change a configuration file while the viewer is open, reload the page to make sure the latest settings are loaded.

For more help, consult the [EVT Wiki](https://github.com/evt-project/evt-viewer-angular/wiki) or contact [evt.developers@gmail.com](mailto:evt.developers@gmail.com).
