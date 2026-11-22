import type { IssueTeam } from "../../types";
import type { LinearCredentials } from "./constants";
import { toLinearIntegrationError } from "./to-linear-integration-error";
import type { CreateLinearClient } from "./types";

interface ListLinearTeamsParams {
  createClient: CreateLinearClient;
  credentials: LinearCredentials;
}

export const listLinearTeams = async (params: ListLinearTeamsParams): Promise<IssueTeam[]> => {
  try {
    const teams = await params.createClient(params.credentials.accessToken).teams({ first: 250 });
    return teams.nodes.map((team) => ({ id: team.id, key: team.key, name: team.name }));
  } catch (error) {
    throw toLinearIntegrationError(error);
  }
};
