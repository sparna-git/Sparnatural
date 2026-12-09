// Project dropdown: the list comes from configs/projects.json, links only (no upload)
// endpoint: a SPARQL endpoint or a .rete file URL, as in the <spar-natural> attribute
document.addEventListener("DOMContentLoaded", async () => {
  const sparnatural = document.querySelector("spar-natural");
  const select = document.getElementById("project-select");

  const projects = await (await fetch("configs/projects.json")).json();
  projects.forEach((project, index) =>
    select.add(new Option(project.name, index)),
  );

  // shows the project already in the HTML attributes (blank if none matches)
  select.value = projects.findIndex(
    (p) =>
      p.src === sparnatural.getAttribute("src") &&
      p.endpoint === sparnatural.getAttribute("endpoint"),
  );

  select.addEventListener("change", () => {
    const project = projects[select.value];
    // an empty link would break Sparnatural, keep the current project
    if (!project.src || !project.endpoint) {
      console.warn(`Project "${project.name}" has no src or endpoint link`);
      return;
    }
    // changing an observed attribute reloads Sparnatural
    sparnatural.setAttribute("endpoint", project.endpoint);
    sparnatural.setAttribute("src", project.src);
  });
});
