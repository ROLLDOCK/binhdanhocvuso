-- AlterTable
ALTER TABLE `user` ADD COLUMN `zaloId` VARCHAR(191) NULL,
    MODIFY `phone` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `User_zaloId_key` ON `User`(`zaloId`);
