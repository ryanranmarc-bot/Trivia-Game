const questionModules = import.meta.glob(["./**/*.js", "!**/index.js"], {
    eager: true,
    import: "default",
});

const questions = Object.entries(questionModules).flatMap(([path, module]) => {
    if (!Array.isArray(module)) {
        throw new TypeError(`Question data file must default-export an array: ${path}`);
    }

    return module.map((question) => {
        const category =
            typeof question.category === "string" && question.category.trim()
                ? question.category
                : question.show;

        if (typeof category !== "string" || !category.trim()) {
            throw new TypeError(`Question data file contains a question without a category: ${path}`);
        }

        return { ...question, category };
    });
});

export default questions;
