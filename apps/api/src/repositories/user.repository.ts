import { eq, sql } from 'drizzle-orm'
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

  /**
   * Using sql tags to avoide Read-Modify-Write Race Condition 
   * All increment happnes at db 
   */
  async incrementXp(db: Db, userId: string, amount: number) {
    await db
      .update(userTable)
      .set({ totalXp: sql`${userTable.totalXp} + ${amount}` })
      .where(eq(userTable.id, userId))
  },

  async incrementModulesCompleted(db: Db, userId: string, amount: number = 1) {
    await db
      .update(userTable)
      .set({ modulesCompleted: sql`${userTable.modulesCompleted} + ${amount}` })
      .where(eq(userTable.id, userId))
  },
}

