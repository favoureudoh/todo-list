
import { format, parseISO, isValid, isBefore, startOfDay } from "date-fns";

import { state } from "./state.js";

import {
    createNewProject,
    deleteProject,
    selectProject
} from "./projectManager.js";

import {
    addTodo,
    deleteTodo,
    toggleTodo,
    updateTodo
} from "./todoManager.js";

import { saveProjects } from "./storage.js";

const projectList = document.querySelector("#project-list");
const todoList = document.querySelector("#todo-list");
const projectForm = document.querySelector("#project-form");
const todoForm = document.querySelector("#todo-form");
const projectSelect = document.querySelector("#todo-project");
const projectHeading = document.querySelector("#current-project");
const projectCount = document.querySelector("#project-count");
const taskCount = document.querySelector("#task-count");
const message = document.querySelector("#message");
const filterSelect = document.querySelector("#todo-filter");

let expandedTodoId = null;

const persist = () => {
    const saved = saveProjects(state.projects);

    if (!saved) {
        showMessage("Changes couldn't be saved.");
    }
};

const persistAndRender = () => {
    persist();
    render();
};

const showMessage = (text) => {
    message.textContent = text;
};

const formatDueDate = (dateString) => {
    if (!dateString) return "No due date";

    const date = parseISO(dateString);

    if (!isValid(date)) return "Invalid date";

    return format(date, "MMM d, yyyy");
};

const getDueStatus = (dateString, completed) => {
    if (!dateString || completed) return "";

    const date = parseISO(dateString);

    if (!isValid(date)) return "";

    if (isBefore(date, startOfDay(new Date()))) {
        return "Overdue";
    }

    return "";
};

const renderProjects = () => {
    projectList.replaceChildren();
    projectSelect.replaceChildren();

    const allButton = document.createElement("button");
    allButton.className = "project-link";

    allButton.textContent = "All tasks";
    allButton.classList.toggle(
        "active",
        state.selectedProjectId === "all"
    );

    allButton.addEventListener("click", () => {
        state.selectedProjectId = "all";
        render();
    });

    projectList.append(allButton);

    state.projects.forEach(project => {
        const item = document.createElement("li");
        item.className = "project-item";

        const selectButton = document.createElement("button");
        selectButton.className = "project-link";
        selectButton.textContent = project.name;

        selectButton.classList.toggle(
            "active",
            project.id === state.selectedProjectId
        );

        selectButton.addEventListener("click", () => {
            selectProject(project.id);
            render();
        });

        item.append(selectButton);

        if (!project.isDefault) {
            const deleteButton = document.createElement("button");
            deleteButton.className = "icon-button";
            deleteButton.textContent = "×";
            deleteButton.setAttribute(
                "aria-label",
                `Delete ${project.name}`
            );

            deleteButton.addEventListener("click", () => {
                if (
                    confirm(
                        `Delete "${project.name}" and all its tasks?`
                    )
                ) {
                    deleteProject(project.id);
                    persistAndRender();
                }
            });

            item.append(deleteButton);
        }

        projectList.append(item);

        const option = document.createElement("option");
        option.value = project.id;
        option.textContent = project.name;

        projectSelect.append(option);
    });

    projectCount.textContent = state.projects.length;
};

const createTodoCard = (todo, project) => {
    const article = document.createElement("article");

    article.className = `todo-card priority-${todo.priority}`;

    if (todo.completed) {
        article.classList.add("is-complete");
    }

    const top = document.createElement("div");
    top.className = "todo-top";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute(
        "aria-label",
        `Mark ${todo.title} complete`
    );

    checkbox.addEventListener("change", () => {
        toggleTodo(project.id, todo.id);
        persistAndRender();
    });

    const title = document.createElement("h3");
    title.textContent = todo.title;

    top.append(checkbox, title);

    const due = document.createElement("p");
    due.className = "todo-due";

    const dueStatus = getDueStatus(todo.dueDate, todo.completed);

    due.textContent = todo.dueDate
        ? `${formatDueDate(todo.dueDate)}${dueStatus ? ` · ${dueStatus}` : ""}`
        : "No due date";

    if (dueStatus) {
        due.classList.add("overdue");
    }

    const priority = document.createElement("span");
    priority.className = `priority-label ${todo.priority}`;
    priority.textContent = todo.priority;

    const description = document.createElement("p");
    description.className = "todo-description";
    description.textContent = todo.description || "No description added.";

    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const expand = document.createElement("button");
    expand.className = "text-button";
    expand.textContent = expandedTodoId === todo.id
        ? "Close details"
        : "Edit details";

    expand.addEventListener("click", () => {
        expandedTodoId = expandedTodoId === todo.id
            ? null
            : todo.id;

        render();
    });

    const remove = document.createElement("button");
    remove.className = "text-button delete-button";
    remove.textContent = "Delete";

    remove.addEventListener("click", () => {
        deleteTodo(project.id, todo.id);

        if (expandedTodoId === todo.id) {
            expandedTodoId = null;
        }

        persistAndRender();
    });

    actions.append(expand, remove);

    article.append(top, due, priority, description, actions);

    if (expandedTodoId === todo.id) {
        article.append(createDetailsForm(todo, project));
    }

    return article;
};

const createDetailsForm = (todo, project) => {
    const form = document.createElement("form");
    form.className = "details-form";

    const title = document.createElement("input");
    title.name = "title";
    title.value = todo.title;
    title.required = true;
    title.setAttribute("aria-label", "Todo title");

    const description = document.createElement("textarea");
    description.name = "description";
    description.value = todo.description;
    description.placeholder = "Describe your task...";
    description.setAttribute("aria-label", "Description");

    const dueDate = document.createElement("input");
    dueDate.type = "date";
    dueDate.name = "dueDate";
    dueDate.value = todo.dueDate;
    dueDate.setAttribute("aria-label", "Due date");

    const priority = document.createElement("select");
    priority.name = "priority";
    priority.setAttribute("aria-label", "Priority");

    ["low", "medium", "high"].forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = `${value} priority`;
        priority.append(option);
    });

    priority.value = todo.priority;

    const save = document.createElement("button");
    save.type = "submit";
    save.className = "primary-button";
    save.textContent = "Save changes";

    form.append(title, description, dueDate, priority, save);

    form.addEventListener("submit", event => {
        event.preventDefault();

        const formData = new FormData(form);

        try {
            updateTodo(project.id, todo.id, {
                title: formData.get("title"),
                description: formData.get("description"),
                dueDate: formData.get("dueDate"),
                priority: formData.get("priority")
            });

            persistAndRender();
            showMessage("Task updated.");
        } catch (error) {
            showMessage(error.message);
        }
    });

    return form;
};

const renderTodos = () => {
    todoList.replaceChildren();

    const selectedProject = state.projects.find(
        project => project.id === state.selectedProjectId
    );

    const showingAll = state.selectedProjectId === "all";

    const projects = showingAll
        ? state.projects
        : selectedProject
            ? [selectedProject]
            : [];

    projectHeading.textContent = showingAll
        ? "All tasks"
        : selectedProject?.name || "Tasks";

    let tasks = projects.flatMap(project =>
        project.todos.map(todo => ({ todo, project }))
    );

    const filter = filterSelect.value;

    if (filter === "active") {
        tasks = tasks.filter(({ todo }) => !todo.completed);
    } else if (filter === "completed") {
        tasks = tasks.filter(({ todo }) => todo.completed);
    }

    taskCount.textContent = tasks.length;

    if (tasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const heading = document.createElement("h3");
        heading.textContent = "A little breathing room.";

        const text = document.createElement("p");
        text.textContent = "No tasks here yet. Add one when you're ready.";

        empty.append(heading, text);
        todoList.append(empty);

        return;
    }

    tasks.forEach(({ todo, project }) => {
        const card = createTodoCard(todo, project);

        if (showingAll) {
            const projectLabel = document.createElement("p");
            projectLabel.className = "task-project";
            projectLabel.textContent = project.name;
            card.prepend(projectLabel);
        }

        todoList.append(card);
    });
};

const render = () => {
    renderProjects();
    renderTodos();
};

projectForm.addEventListener("submit", event => {
    event.preventDefault();

    const formData = new FormData(projectForm);

    try {
        const project = createNewProject(formData.get("name"));

        selectProject(project.id);

        projectForm.reset();

        persistAndRender();
        showMessage("Project created.");
    } catch (error) {
        showMessage(error.message);
    }
});

todoForm.addEventListener("submit", event => {
    event.preventDefault();

    const formData = new FormData(todoForm);

    try {
        addTodo(formData.get("projectId"), {
            title: formData.get("title"),
            description: formData.get("description"),
            dueDate: formData.get("dueDate"),
            priority: formData.get("priority")
        });

        selectProject(formData.get("projectId"));

        todoForm.reset();

        persistAndRender();
        showMessage("Task added to your notebook.");
    } catch (error) {
        showMessage(error.message);
    }
});

filterSelect.addEventListener("change", render);

export { render };
