export const showcaseLimit = 3;

// Older portfolios have no saved order. Keep their current opening slide.
export function defaultShowcase(projects) {
    const lead = projects.find(project => project.image === 'project:bentley-clone');
    const ordered = lead ? [lead, ...projects.filter(project => project !== lead)] : projects;
    return ordered.slice(0, showcaseLimit);
}

export function showcaseProjects(projects) {
    const pinned = projects
        .filter(p => Number.isInteger(p.showcasePosition) && p.showcasePosition > 0)
        .sort((a, b) => a.showcasePosition - b.showcasePosition);
    return pinned.length ? pinned.slice(0, showcaseLimit) : defaultShowcase(projects);
}

// Null returns to automatic selection. Never rearrange the gallery itself.
export function setShowcase(projects, ids) {
    if (ids !== null && (!ids.length || ids.length > showcaseLimit ||
        new Set(ids).size !== ids.length || ids.some(id => !projects.some(p => p.id === id)))) {
        throw new Error('Choose up to three different published projects.');
    }
    return projects.map(project => {
        const next = { ...project };
        const index = ids === null ? -1 : ids.indexOf(project.id);
        if (index < 0) delete next.showcasePosition;
        else next.showcasePosition = index + 1;
        return next;
    });
}
