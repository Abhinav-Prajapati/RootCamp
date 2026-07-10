import type { Db } from '@rootcamp/db'
import { UserRepository } from '../repositories'
import { NotFoundError } from '../lib/errors'
import { authorize } from '../authorization'
import type { AppAbility } from '../authorization'

export const ProfileService = {
  async getProfile(db: Db, userId: string, ability?: AppAbility) {
    const user = await UserRepository.findById(db, userId)
    if (!user) {
      throw new NotFoundError('User', userId)
    }
    if (ability) {
      authorize(ability, 'read', { ...user, kind: 'User' })
    }
    return user
  },

  async updateProfile(
    db: Db,
    userId: string,
    updates: Partial<{
      name: string
      image: string
      linuxExperience: string
      primaryGoal: string
    }>,
    ability?: AppAbility
  ) {
    const existing = await UserRepository.findById(db, userId)
    if (!existing) {
      throw new NotFoundError('User', userId)
    }
    if (ability) {
      authorize(ability, 'update', { ...existing, kind: 'User' })
    }

    const updated = await UserRepository.updateById(db, userId, updates)
    if (!updated) {
      throw new NotFoundError('User', userId)
    }
    return updated
  },
}
