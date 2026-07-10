import type { Db } from '@rootcamp/db'
import { UserRepository } from '../repositories'
import { NotFoundError } from '../lib/errors'

export const ProfileService = {
  async getProfile(db: Db, userId: string) {
    const user = await UserRepository.findById(db, userId)
    if (!user) {
      throw new NotFoundError('User', userId)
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
    }>
  ) {
    const updated = await UserRepository.updateById(db, userId, updates)
    if (!updated) {
      throw new NotFoundError('User', userId)
    }
    return updated
  },
}
