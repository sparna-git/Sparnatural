_[Home](index.html) > Sparnatural without a SPARQL endpoint_

# Sparnatural without a SPARQL endpoint (.rete files)

Sparnatural normally sends its queries to a SPARQL endpoint. If you don't have one, you can compile your RDF data into a single `.rete` file, put it on any static web hosting (GitHub Pages, a simple web server...), and give its URL to Sparnatural. The queries are then executed directly in the user's browser.

This relies on [Rete](https://caviri.github.io/rete/), a compact binary format for RDF that comes with its own SPARQL engine.

## 1. Generate the .rete file

The simplest way is to use the Rete command line tool with [Docker](https://docs.docker.com/get-docker/), which must be installed on your machine. Run this command in the folder that contains your RDF file:

```bash
docker run --rm -v "${PWD}:/data" -w /data ghcr.io/caviri/rete-cli:0.7.9 build my-data.rdf -o my-data.rete
```

Other ways to generate a `.rete` file (native command line tool, Python, JavaScript, or directly in the browser) are described in the [Rete documentation install](https://caviri.github.io/rete/docs/install.html).

## 2. Publish the file

Put the `.rete` file on any web server, for example on GitHub Pages or next to your Sparnatural page. If the file is on another server than your page, this server must allow CORS.

## 3. Load it in Sparnatural

Put the URL of the `.rete` file in the `endpoint` attribute, in place of a SPARQL endpoint URL:

```html
<spar-natural
  src="config.ttl"
  endpoint="https://example.org/data/my-dataset.rete"
  lang="en"
></spar-natural>
```

Sparnatural recognizes the file by its extension, a URL ending with `.rete` is queried in the browser, and any other URL is treated as a SPARQL endpoint. Relative URLs work too (`endpoint="data/my-dataset.rete"`). Nothing else is needed in the page, Sparnatural loads the Rete engine by itself.

### Executing the final query

Sparnatural is usually integrated with YASGUI to display the results (see [HTML page and Javascript integration](Javascript-integration.md)). In that case, do not call `yasqe.query()`, it sends the query over HTTP to a SPARQL endpoint, so it cannot query a `.rete` file. Use `sparnatural.executeSparql` instead, which works with both a `.rete` file and a regular SPARQL endpoint:

```javascript
sparnatural.addEventListener("submit", (event) => {
  sparnatural.disablePlayBtn();
  sparnatural.executeSparql(
    yasqe.getValue(),
    (data) => {
      yasr.setResponse(data);
      sparnatural.enablePlayBtn();
    },
    (error) => {
      console.error(error);
      sparnatural.enablePlayBtn();
    },
  );
});
```

## How it works

Sparnatural runs the Rete engine in a background thread of the page (a Web Worker). For each query, the engine downloads only the parts of the file it needs, not the whole file.

## Example

The ["Référentiel d'interopérabilité du médicament"](https://sparna-git.github.io/referentiel-medicaments/explorateur/) can query its data from a `.rete` file, turn on the switch "Interroger le fichier local" to query the file instead of the SPARQL endpoint.
