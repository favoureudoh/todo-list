
const createProject = (name, isDefault = false) => ({
    id: crypto.randomUUID(),
    name: name.trim(),
    isDefault,
    todos: []
});

export default createProject;
