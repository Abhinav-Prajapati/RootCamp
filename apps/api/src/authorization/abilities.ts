import { AbilityBuilder, createMongoAbility, type MongoAbility } from '@casl/ability'
import type { AppSubjects } from './subjects'

type Actions = 'create' | 'read' | 'update' | 'delete' | 'manage'

export type AppAbility = MongoAbility<[Actions, AppSubjects]>

export interface AuthUserContext {
  id: string
  role?: string | null
}

export function defineAbilityFor(user?: AuthUserContext | null): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility)

  if (!user) {
    can('read', 'Module', { isPublished: true })
    return build({
      detectSubjectType: (item: any) => item.kind || item.constructor?.name
    })
  }

  can('read', 'Module', { isPublished: true })
  can('create', 'Module')
  can('read', 'Module', { createdBy: user.id })
  can('update', 'Module', { createdBy: user.id })
  can('delete', 'Module', { createdBy: user.id })

  can('create', 'Topic')
  can('update', 'Topic', { createdBy: user.id })
  can('delete', 'Topic', { createdBy: user.id })
  can('create', 'Task')

  can('read', 'User', { id: user.id })
  can('update', 'User', { id: user.id })

  can('create', 'TaskProgress', { userId: user.id })
  can('read', 'TaskProgress', { userId: user.id })
  can('create', 'TopicProgress', { userId: user.id })
  can('read', 'TopicProgress', { userId: user.id })

  if (user.role === 'creator' || user.role === 'admin') {
    can('manage', 'Module')
    can('manage', 'Topic')
    can('manage', 'Task')
  }

  if (user.role === 'admin') {
    can('manage', 'all')
  }

  return build({
    detectSubjectType: (item: any) => item.kind || item.constructor?.name
  })
}
