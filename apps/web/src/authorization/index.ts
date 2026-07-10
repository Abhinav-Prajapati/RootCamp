import { AbilityBuilder, createMongoAbility, type MongoAbility } from '@casl/ability'

export type AppSubjects =
  | 'Module'
  | 'Topic'
  | 'Task'
  | 'User'
  | 'TaskProgress'
  | 'TopicProgress'
  | 'all'
  | Record<string, any>

type Actions = 'create' | 'read' | 'update' | 'delete' | 'manage'

export type AppAbility = MongoAbility<[Actions, AppSubjects]>

export interface AuthUserContext {
  id: string
  role?: string | null
}

export function defineAbilityFor(user?: AuthUserContext | null): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility)

  if (!user) {
    can('read', 'Module')
    return build()
  }

  // All authenticated users
  can('read', 'Module')
  can('read', 'User')
  can('update', 'User')

  // Creator / Admin
  if (user.role === 'creator' || user.role === 'admin') {
    can('create', 'Module')
    can('update', 'Module')
    can('delete', 'Module')
    can('create', 'Topic')
    can('update', 'Topic')
    can('delete', 'Topic')
    can('create', 'Task')
  }

  // Admin
  if (user.role === 'admin') {
    can('manage', 'all')
  }

  return build({
    detectSubjectType: (item: any) => item.kind || item.constructor?.name
  })
}
