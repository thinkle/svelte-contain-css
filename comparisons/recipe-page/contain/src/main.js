import { mount } from "svelte";
import "contain-css-svelte/vars/defaults.css";
import "contain-css-svelte/themes/lightordark.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
