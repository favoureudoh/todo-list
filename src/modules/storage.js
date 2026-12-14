
const STORAGE_KEY = "noted-todos";

const saveProjects = (projects) => {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(projects)
        );

        return true;
    } catch (error) {
        console.error("Could not save projects:", error);
        return false;
    }
};

const loadProjects = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) return null;

        const projects = JSON.parse(stored);

        if (!Array.isArray(projects)) return null;

        const valid = projects.every(project =>
            project &&
            typeof project.id === "string" &&
            typeof project.name === "string" &&
            Array.isArray(project.todos)
        );

        if (!valid) return null;

        return projects;
    } catch (error) {
        console.error("Could not load projects:", error);
        return null;
    }
};

export { saveProjects, loadProjects };
