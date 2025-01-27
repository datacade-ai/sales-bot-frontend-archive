import { postRequest } from "../../axiosWrapper"

export enum NodeType {
    LINKEDIN_MESSAGE = "linkedin_message",
    LINKEDIN_FOLLOWUP = "linkedin_followup",
    LINKEDIN_CONNECTION = "linkedin_connection_message",
    LINKEDIN_INMAIL = "linkedin_inmail",
    LINKEDIN_CONNECTION_WITH_MESSAGE = "linkedin_connection_with_message",
    EMAIL = "email",
    FOLLOWUP = "followup",
    WAIT = "wait"
}

export enum ContentType {
    EMAIL = "email",
    FOLLOWUP = "followup",
    LINKEDIN_MESSAGE = "linkedin_message",
    LINKEDIN_FOLLOWUP = "linkedin_followup",
    LINKEDIN_CONNECTION_MESSAGE = "linkedin_connection_message"
}

export interface WorkflowNode {
    uniqueId: string;
    type: NodeType;
    contentType: ContentType;
    waitTime: number;
    onSuccessId: string | null;
    onFailureId: string | null;
    delayTime: number;
    message?:string;
}

export interface WorkflowPayload {
    startNodeId: string;
    nodes: WorkflowNode[];
}

export const postWorkflow = async (data: WorkflowPayload) => {
    return await postRequest('/workflow-management/process', data);
}
