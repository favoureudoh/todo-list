
import createProject from "./project.js";

const state = {
    projects: [],
    selectedProjectId: null
};

const createInitialState = () => {
    const defaultProject = createProject("My Tasks", true);

    return {
        projects: [defaultProject],
        selectedProjectId: defaultProject.id
    };
};

const initializeState = (projects) => {
    state.projects = projects;

    let defaultProject = state.projects.find(
        project => project.isDefault
    );

    if (!defaultProject) {
        defaultProject = createProject("My Tasks", true);
        state.projects.unshift(defaultProject);
    }

    state.selectedProjectId = defaultProject.id;
};

const getProjectById = (id) =>
    state.projects.find(project => project.id === id);

export {
    state,
    createInitialState,
    initializeState,
    getProjectById
};
