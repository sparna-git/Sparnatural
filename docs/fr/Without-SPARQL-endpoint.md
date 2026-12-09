_[Accueil](index.html) > Sparnatural sans point d'accès SPARQL_

Cette page a été traduite automatiquement à partir de la [page d'origine en anglais](../Without-SPARQL-endpoint.md) - le 09/12/2026

# Sparnatural sans point d'accès SPARQL (fichiers .rete)

Sparnatural envoie normalement ses requêtes à un point d'accès SPARQL. Si vous n'en avez pas, vous pouvez compiler vos données RDF dans un seul fichier `.rete`, le mettre en ligne comme n'importe quel autre fichier de votre site (GitHub Pages, un simple serveur web...) et donner son URL à Sparnatural. Les requêtes sont alors exécutées directement dans le navigateur de l'utilisateur.

Cela repose sur [Rete](https://caviri.github.io/rete/), un format binaire compact pour RDF, fourni avec son propre moteur SPARQL.

## 1. Générer le fichier .rete

Le plus simple est d'utiliser l'outil en ligne de commande de Rete avec [Docker](https://docs.docker.com/get-docker/), qui doit être installé sur votre machine. Lancez cette commande dans le dossier qui contient votre fichier RDF :

```bash
docker run --rm -v "${PWD}:/data" -w /data ghcr.io/caviri/rete-cli:0.7.9 build mes-donnees.rdf -o mes-donnees.rete
```

Les autres façons de générer un fichier `.rete` (outil en ligne de commande natif, Python, JavaScript, ou directement dans le navigateur) sont décrites dans la [documentation d'installation de Rete](https://caviri.github.io/rete/docs/install.html).

## 2. Publier le fichier

Déposez le fichier `.rete` sur n'importe quel serveur web, par exemple sur GitHub Pages ou à côté de votre page Sparnatural. Si le fichier est sur un autre serveur que votre page, ce serveur doit autoriser CORS.

## 3. Le charger dans Sparnatural

Mettez l'URL du fichier `.rete` dans l'attribut `endpoint`, à la place de l'URL d'un point d'accès SPARQL :

```html
<spar-natural
  src="config.ttl"
  endpoint="https://example.org/data/mes-donnees.rete"
  lang="fr"
></spar-natural>
```

Sparnatural reconnaît le fichier à son extension, une URL qui se termine par `.rete` est interrogée dans le navigateur, et toute autre URL est traitée comme un point d'accès SPARQL. Les URL relatives fonctionnent aussi (`endpoint="data/mes-donnees.rete"`). Rien d'autre n'est nécessaire dans la page : Sparnatural charge lui-même le moteur Rete.

### Exécuter la requête finale

Sparnatural est généralement intégré avec YASGUI pour afficher les résultats (voir [Page HTML et intégration Javascript](Javascript-integration.md)). Dans ce cas, n'appelez pas `yasqe.query()`, il envoie la requête en HTTP à un point d'accès SPARQL, il ne peut donc pas interroger un fichier `.rete`. Utilisez plutôt `sparnatural.executeSparql`, qui fonctionne aussi bien avec un fichier `.rete` qu'avec un point d'accès SPARQL classique :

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

## Fonctionnement

Sparnatural exécute le moteur Rete dans un fil d'exécution en arrière-plan de la page (un Web Worker). Pour chaque requête, le moteur ne télécharge que les parties du fichier dont il a besoin, pas le fichier entier.

## Exemple

Le [« Référentiel d'interopérabilité du médicament »](https://sparna-git.github.io/referentiel-medicaments/explorateur/) peut interroger ses données depuis un fichier `.rete`, activez l'interrupteur « Interroger le fichier local » pour interroger le fichier à la place du point d'accès SPARQL.
