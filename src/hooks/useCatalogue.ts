import { useContext } from "react";
import { catalogueContext } from "../contexts/catalogueState";

export const useCatalogue = () => {
  const catalogue = useContext(catalogueContext);
  if (!catalogue) throw new Error("Catalogue must be used inside the application layout.");
  return catalogue;
};
