const Artifacts = require('../../models/Artifacts');
const catagory = require('../../models/catagory');
const collection = require('../../models/collection');
const object_type = require('../../models/object_type');
const museum = require('../../models/museum');
const { decryptFile } = require('../../utils/encryption');
const { Op } = require('sequelize');

const getAllArtifacts = async (req, res) => {
    const {
        page = 1,
        search = "",
        catagory_id,
        collection_id,
        museum_id,
        object_type_id
    } = req.body;

    const limit = 15;
    const offset = (page - 1) * limit;

    try {
        // Base where clause (soft delete)
        let whereClause = {
            deleted: false
        };

        // 🔍 Text search (split words)
        if (search.trim() !== "") {
            const keywords = search.trim().split(/\s+/);

            // Conditions that require ALL keywords to be present in the name
            const nameConditions = keywords.map(word => ({
                name: { [Op.like]: `%${word}%` }
            }));

            // Conditions that require ALL keywords to be present in the tags (comma-separated string)
            const tagsConditions = keywords.map(word => ({
                tags: { [Op.like]: `%${word}%` }
            }));

            // Require either: (all name keywords match) OR (all tags keywords match)
            whereClause[Op.and] = [
                { deleted: false },
                {
                    [Op.or]: [
                        { [Op.and]: nameConditions },
                        { [Op.and]: tagsConditions }
                    ]
                }
            ];
        }

        // 🎯 Filters (only apply if provided)
        if (catagory_id) {
            whereClause.catagory_id = catagory_id;
        }

        if (collection_id) {
            whereClause.collection_id = collection_id;
        }

        if (museum_id) {
            whereClause.museum_id = museum_id;
        }

        if (object_type_id) {
            whereClause.object_type_id = object_type_id;
        }

        const artifacts = await Artifacts.findAll({
            where: whereClause,
            include: [
                {
                    model: catagory,
                    attributes: ['catagory_id', 'catagory_name']
                },
                {
                    model: collection,
                    attributes: ['collection_id', 'collection_name']
                },
                {
                    model: object_type,
                    attributes: ['object_type_id', 'object_type_name']
                },
                {
                    model: museum,
                    attributes: ['museum_id', 'museum_name']
                }
            ],
            offset: parseInt(offset),
            limit: parseInt(limit),
            order: [['artifact_id', 'ASC']]
        });

        // 🔐 Decrypt images
        const processed = artifacts.map((a) => {
            const artifactData = a.toJSON();
            try {
                const artifactImg = decryptFile(artifactData.url_artifact);
                const rgpageImg = decryptFile(artifactData.url_rgpage);

                return {
                    ...artifactData,
                    artifact_base64: `data:image/jpeg;base64,${artifactImg.toString('base64')}`,
                    rgpage_base64: `data:image/jpeg;base64,${rgpageImg.toString('base64')}`
                };
            } catch (err) {
                console.error("Decryption error for record", artifactData.artifact_id, err);
                return {
                    ...artifactData,
                    artifact_base64: null,
                    rgpage_base64: null
                };
            }
        });

        return res.json({
            page: Number(page),
            limit: Number(limit),
            data: processed
        });

    } catch (err) {
        console.error("Search error:", err);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = getAllArtifacts;
