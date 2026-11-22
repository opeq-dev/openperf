import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { errorFindOneOptions } from "@/libs/api";
import { useEntityTimeControls } from "@/libs/page-query";
import { PageTimeRangeSelect } from "@/widgets/page-filter-bar";

import { ErrorTriageHotkeys } from "../components";
import { useErrorTriage } from "../hooks";
import { ErrorHeader, ErrorOccurrence, ErrorSidebar, ErrorToolbar } from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/errors/$id");

export const ErrorPage = () => {
  const { id } = route.useParams();
  const search = route.useSearch();
  const navigate = route.useNavigate();

  const time = useEntityTimeControls({
    search,
    initialNow: route.useLoaderData()?.now,
    onChange: (window) => void navigate({ search: (prev) => ({ ...prev, window }), replace: true }),
  });

  const { data: error } = useSuspenseQuery(errorFindOneOptions({ path: { id } }));
  const triage = useErrorTriage({ target: error });

  return (
    <HotkeysProvider scope="error">
      <PageLayout
        aside={
          <ErrorSidebar error={error} query={{ from: time.from, to: time.to }} triage={triage} />
        }
        header={
          <>
            <PageHeader actions={<PageTimeRangeSelect time={time} />}>
              <ErrorHeader error={error} />
            </PageHeader>
            {error.message && <p className="text-body-lg text-secondary">{error.message}</p>}
          </>
        }
        key={id}
        toolbar={<ErrorToolbar error={error} />}
      >
        <ErrorOccurrence error={error} eventId={search.occurrence} time={time} />
      </PageLayout>
      <ErrorTriageHotkeys error={error} triage={triage} />
    </HotkeysProvider>
  );
};
