import { AbilityBuilder, createMongoAbility, type MongoAbility } from '@casl/ability'
import type { User } from './index'
import type { AppSubjects } from './subjects'

type Actions = 'create' | 'read' | 'update' | 'delete' | 'manage'

export type AppAbility = MongoAbility<[Actions, AppSubjects]>

export function defineAbilityFor(user: User): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility)

  if (user.role === 'admin') {
    can('manage', 'all')   // admins can do anything
  }

  if (user.role === 'creator' || user.role === 'admin') {
    can('create', 'Module')
    can('update', 'Module', { createdBy: user.id })   // only own modules
    can('delete', 'Module', { createdBy: user.id })
    can('update', 'Topic', { createdBy: user.id })
    can('delete', 'Topic', { createdBy: user.id })
  }

  // All authenticated users
  can('read', 'Module', { isPublished: true })    // published modules
  can('read', 'Module', { createdBy: user.id })   // own drafts
  can('create', 'TaskProgress', { userId: user.id })
  can('read', 'User', { id: user.id })
  can('update', 'User', { id: user.id })


  return build({
    detectSubjectType: item => (item as any).kind
  })
}
