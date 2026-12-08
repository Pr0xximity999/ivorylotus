async function fetch_component(component) {
    return await fetch(`/assets/components/${component}.html`)
        .then((response) => response.text())
        .then((text) => new DOMParser().parseFromString(text, "text/html").children)
}

const components = [...document.querySelectorAll("*")]
    .filter(e => e.tagName.startsWith("COMPONENT-"))
    .reduce((acc, e) => {
        (acc[e.tagName] ??= []).push(e);
        return acc;
    }, {});

console.log(components);

// Object.keys(components).forEach( key => {
//     const comp_name = key.split("-")[1]
//     components[key].forEach(async comp => {
//         const comp_element = await fetch_component(comp_name);
//         while (comp_element.length > 0) {
//             comp.appendChild(comp_element[0]);
//         }
//     })
// })


const nav_comp = await fetch_component("navbar");

const navs = [...document.getElementsByTagName("component-navbar")];

navs.forEach(nav => {
    while (nav_comp.length > 0) {
        nav.appendChild(nav_comp[0]);
    }
});