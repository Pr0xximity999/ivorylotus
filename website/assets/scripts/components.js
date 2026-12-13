// Function to fetch the custom components
async function fetch_component(component) {
    return await fetch(`/assets/components/${component.toLowerCase()}.html`)
        .then((response) => response.text())
        .then((text) => new DOMParser().parseFromString(text, "text/html"))
        .then((dom) => [...dom.body.children])
}

class ComponentNav extends HTMLElement {
    async connectedCallback() {
        this.replaceWith(...await fetch_component("navbar"))
    }
}

customElements.define("component-nav", ComponentNav);