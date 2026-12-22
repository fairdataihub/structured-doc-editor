// Only for the preview links: every other address opens the first one. Delete this file before merging.
export default defineNuxtRouteMiddleware((to) => {
  if (!/^\/preview\/[ab]\/?$/.test(to.path)) return navigateTo("/preview/a");
});
