
import createTodo from "./todo.js";
import { getProjectById } from "./state.js";

const addTodo = (projectId, details) => {
    const project = getProjectById(projectId);

    if (!project) {
        throw new Error("Project not found.");
    }

    if (!details.title.trim()) {
        throw new Error("Todo title is required.");
    }

    const todo = createTodo(details);

    project.todos.push(todo);

    return todo;
};

const deleteTodo = (projectId, todoId) => {
    const project = getProjectById(projectId);

    if (!project) return false;

    project.todos = project.todos.filter(
        todo => todo.id !== todoId
    );

    return true;
};

const toggleTodo = (projectId, todoId) => {
    const project = getProjectById(projectId);

    const todo = project?.todos.find(
        todo => todo.id === todoId
    );

    if (!todo) return false;

    todo.completed = !todo.completed;

    return true;
};

const updateTodo = (projectId, todoId, updates) => {
    const project = getProjectById(projectId);

    const todo = project?.todos.find(
        todo => todo.id === todoId
    );

    if (!todo) return false;

    if (
        updates.title !== undefined &&
        !updates.title.trim()
    ) {
        throw new Error("Todo title cannot be empty.");
    }

    const allowedFields = [
        "title",
        "description",
        "dueDate",
        "priority"
    ];

    allowedFields.forEach(field => {
        if (updates[field] !== undefined) {
            todo[field] = updates[field];
        }
    });

    return true;
};

export {
    addTodo,
    deleteTodo,
    toggleTodo,
    updateTodo
};
