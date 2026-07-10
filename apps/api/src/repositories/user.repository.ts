import { eq } from 'drizzle-orm'
import type { Db } from '@rootcamp/db'
import { user as userTable } from '@rootcamp/db'

export const UserRepository = {
  async findById(db: Db, id: string) {
    const [user] = await db.select().from(userTable).where(eq(userTable.id, id))
    return user || null
  },

  async updateById(
    db: Db,
    id: string,
    updates: Partial<{
      name: string
      image: string
      linuxExperience: string
      primaryGoal: string
      totalXp: number
      modulesCompleted: number
    }>
  ) {
    const [updated] = await db
      .update(userTable)
      .set(updates)
      .where(eq(userTable.id, id))
      .returning()
    return updated || null
  },
}
