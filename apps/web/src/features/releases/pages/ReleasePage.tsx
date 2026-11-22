import { DialogConfirm } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { releaseFindOneOptions } from "@/libs/api";
import { useEntityTimeControls } from "@/libs/page-query";
import { useOrganization } from "@/providers/organization-provider";
import { PageTimeRangeSelect } from "@/widgets/page-filter-bar";

import { useReleaseDeletion } from "../hooks";
import {
  ReleaseCharts,
  ReleaseCommits,
  ReleaseDeploys,
  ReleaseHeader,
  ReleaseNewIssues,
  ReleaseProjects,
  ReleaseSidebar,
  ReleaseToolbar,
} from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/releases/$id");

export const ReleasePage = () => {
  const { id } = route.useParams();
  const { projects } = useOrganization();
  const navigate = route.useNavigate();
  const navigateAway = useNavigate();

  const time = useEntityTimeControls({
    search: route.useSearch(),
    initialNow: route.useLoaderData()?.now,
    onChange: (window) => void navigate({ search: (prev) => ({ ...prev, window }), replace: true }),
  });

  const { data: release } = useSuspenseQuery(releaseFindOneOptions({ path: { id } }));
  const deletion = useReleaseDeletion({
    onDeleted: () =>
      void navigateAway({ from: "/$organizationSlug", to: "/$organizationSlug/releases" }),
  });
  const project = (projectId: string) => projects.find((item) => item.id === projectId);

  return (
    <>
      <PageLayout
        aside={<ReleaseSidebar project={project} release={release} />}
        header={
          <PageHeader actions={<PageTimeRangeSelect time={time} />}>
            <ReleaseHeader release={release} />
          </PageHeader>
        }
        key={id}
        toolbar={<ReleaseToolbar deletion={deletion} release={release} />}
      >
        <ReleaseCharts release={release} time={time} />
        <ReleaseProjects project={project} release={release} />
        <ReleaseNewIssues project={project} release={release} />
        <ReleaseCommits project={project} release={release} />
        <ReleaseDeploys project={project} release={release} />
      </PageLayout>
      <DialogConfirm handle={deletion.handle} pending={deletion.pending} />
    </>
  );
};
