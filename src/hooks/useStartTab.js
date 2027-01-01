// The tab a page should open on. Other pages in the app pass it along as
// state, and links from websites put it in the address, such as ?tab=menu
import { useLocation } from "react-router-dom";

export function useStartTab(ids) {
  const { state, search } = useLocation();
  const wanted = state?.initialTab || new URLSearchParams(search).get("tab");
  return ids.includes(wanted) ? wanted : undefined;
}
