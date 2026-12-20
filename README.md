# EVT Viewer

EVT (Edition Visualization Technology) is an open-source tool for publishing digital editions of TEI-encoded texts as interactive web applications. The viewer runs in the browser and can display edition content alongside images and other configured resources.

The current development version is **2.1.0-beta**. See [`CHANGELOG.md`](CHANGELOG.md) for recent changes and the [GitHub releases](https://github.com/evt-project/evt-viewer-angular/releases) for downloadable packages.

## About EVT

EVT began as a tool for the digital edition of the Vercelli Book and has since grown into a viewer for different kinds of TEI-based editions. It is designed to let scholars publish and present encoded texts on the web without having to build a viewer from scratch, while giving readers an interface for exploring the text, its structure, and associated resources.

## How it works

EVT is a client-side Angular application. It loads the TEI/XML edition files and YAML configuration in the browser, parses the source text, and renders the edition and its available tools. Edition configuration controls the text sources, images and other resources, interface options, and editorial conventions. This lets an edition be prepared and customized without a separate XSLT preprocessing step or a server-side EVT component.

The viewer supports different edition levels and display modes, including integrated and synoptic views, and can connect text with images and other edition resources. The exact tools and presentation depend on the edition and its configuration; see the [EVT Wiki](https://github.com/evt-project/evt-viewer-angular/wiki) for details.

## Using EVT

To prepare an edition without modifying the source code, download a release package and follow the user guide. The [`USER_README.md`](USER_README.md) in this repository is included in release packages as `README.md`. Configuration and usage details are also available in the [EVT Wiki](https://github.com/evt-project/evt-viewer-angular/wiki).

## Development

### Requirements

The release build script requires a Node.js version supported by Angular 18: `^18.19.1`, `^20.11.1`, or `>=22`. The project uses Angular 18.2 and Angular CLI 18.2.

### Set up and run

```sh
git clone --branch develop https://github.com/evt-project/evt-viewer-angular.git
cd evt-viewer-angular
npm ci
npm start
```

Open [http://localhost:4205](http://localhost:4205). The development server reloads when source files change.

### Common commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the development server on port 4205 |
| `npm run build` | Build the application into `dist/evt-viewer-angular/` |
| `npm run build:release` | Create the release package in `release/` |
| `npm test` | Run unit tests with Karma |
| `npm run lint` | Lint TypeScript and Angular templates |
| `npm run doc:build` | Generate Compodoc documentation |

`npm run build:release` can include edition data and configuration from paths set in `user_paths.sh`. Check that file before building a release; its default paths refer to the separate `evt-sample-documents` repository.

The repository still contains an end-to-end test target (`npm run e2e`) based on Protractor. Protractor is deprecated; use this target only if your development environment supports the existing setup.

## Configuration and contribution

The default edition configuration is `src/assets/config/config.yaml`. Editorial conventions are configured in `src/assets/config/editorial_conventions_config.yaml`; additional examples and UI options are described in the [Wiki](https://github.com/evt-project/evt-viewer-angular/wiki).

For development guidelines and the contribution workflow, see the [Development Wiki page](https://github.com/evt-project/evt-viewer-angular/wiki/Development). Bug reports, feature requests, and other feedback are welcome at [evt.developers@gmail.com](mailto:evt.developers@gmail.com).
