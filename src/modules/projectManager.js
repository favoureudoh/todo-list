
import createProject from "./project.js";
import { state } from "./state.js";

const createNewProject = (name) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
        throw new Error("Project name cannot be empty.");
    }

    const exists = state.projects.some(
        project => project.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (exists) {
        throw new Error("That project already exists.");
    }

    const project = createProject(trimmedName);

    state.projects.push(project);

    return project;
};

const deleteProject = (projectId) => {
    const project = state.projects.find(
        project => project.id === projectId
    );

    if (!project || project.isDefault) {
        return false;
    }

    state.projects = state.projects.filter(
        project => project.id !== projectId
    );

    if (state.selectedProjectId === projectId) {
        state.selectedProjectId = state.projects[0].id;
    }

    return true;
};

const selectProject = (projectId) => {
    if (!state.projects.some(project => project.id === projectId)) {
        return false;
    }

    state.selectedProjectId = projectId;
    return true;
};

export {
    createNewProject,
    deleteProject,
    selectProject
};
