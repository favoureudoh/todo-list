
import "./styles.css";

import {
    state,
    createInitialState,
    initializeState
} from "./modules/state.js";

import { loadProjects, saveProjects } from "./modules/storage.js";
import { render } from "./modules/dom.js";

const savedProjects = loadProjects();

if (savedProjects && savedProjects.length > 0) {
    initializeState(savedProjects);
} else {
    const initialState = createInitialState();

    initializeState(initialState.projects);
    saveProjects(state.projects);
}

render();
