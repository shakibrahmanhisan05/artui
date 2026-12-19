/* eslint-disable */
/**
 * Generated data model types. Hand-written in Phase 1 from the standard Convex template because no
 * deployment existed yet; `npx convex dev` / `convex deploy` regenerate this file.
 */
import type { DataModelFromSchemaDefinition, DocumentByName, TableNamesInDataModel, SystemTableNames } from 'convex/server';
import type { GenericId } from 'convex/values';
import schema from '../schema.js';

export type TableNames = TableNamesInDataModel<DataModel>;
export type Doc<TableName extends TableNames> = DocumentByName<DataModel, TableName>;
export type Id<TableName extends TableNames | SystemTableNames> = GenericId<TableName>;
export type DataModel = DataModelFromSchemaDefinition<typeof schema>;
