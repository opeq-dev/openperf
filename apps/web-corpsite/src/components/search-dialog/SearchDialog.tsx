import { useStaticSearch } from "fumadocs-core/search/client";
import {
  SearchDialog as BaseSearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from "fumadocs-ui/components/dialog/search";

export const SearchDialog = (props: SharedProps) => {
  const search = useStaticSearch({ from: "/api/search.json" });

  return (
    <BaseSearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </BaseSearchDialog>
  );
};
