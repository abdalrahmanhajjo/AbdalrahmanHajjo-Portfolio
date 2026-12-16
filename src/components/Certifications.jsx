import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useEditMode } from '../context/EditModeContext';
import EditableText from './edit/EditableText';
import { AddRow, ListControls } from './edit/ListControls';

const blankGroup = () => ({ title: 'New issuer', org: '', items: [] });
const blankItem = () => ({ name: 'New certificate', link: '' });

// Certifications render as ruled lists — one column per issuing body. Items
// that carry a verification link become anchors; the rest stay plain text.
//
// Both levels are editable by the owner: issuers and the certificates inside
// them can be added, reordered and deleted, and the verification link is a
// real field rather than something only the seed file could set.
const Certifications = () => {
  const { portfolio, updateField } = usePortfolio();
  const { editMode } = useEditMode();
  const groups = portfolio?.certifications ?? [];
  const title = portfolio?.site?.credsTitle ?? 'Certifications';

  // Hidden from visitors when empty, but the owner needs a way back in.
  if (groups.length === 0 && !editMode) return null;

  return (
    <section className="section wrap" id="credentials" aria-labelledby="credentials-title">
      <h2 className="display h2" id="credentials-title" data-reveal>
        <EditableText
          className="gt"
          value={title}
          onChange={(v) => updateField('site.credsTitle', v)}
          placeholder="Section title"
        />
      </h2>

      <div className="cred-grid" data-reveal>
        {groups.map((group, gi) => {
          const items = group.items ?? [];
          return (
            <div key={group.title ?? gi} className="cred-ticket">
              <EditableText
                as="h3"
                className="cred-group-title"
                value={group.title}
                onChange={(v) => updateField(`certifications.${gi}.title`, v)}
                placeholder="Group title"
              />
              <EditableText
                as="p"
                className="cred-org"
                value={group.org ?? ''}
                onChange={(v) => updateField(`certifications.${gi}.org`, v)}
                placeholder="Issuer"
              />

              <ul className="cred-items">
                {items.map((item, ii) => {
                  const label = (
                    <EditableText
                      as="span"
                      value={item.name}
                      onChange={(v) => updateField(`certifications.${gi}.items.${ii}.name`, v)}
                      placeholder="Certificate name"
                    />
                  );

                  // In edit mode the row is never an anchor: a link that
                  // navigates away on click cannot also be a text field, and
                  // the URL itself has to be editable somewhere.
                  if (editMode) {
                    return (
                      <li key={ii} className="cred-item-edit">
                        <span className="cred-item">{label}</span>
                        <div className="edit-field">
                          <span>Link</span>
                          <EditableText
                            value={item.link ?? ''}
                            onChange={(v) =>
                              updateField(`certifications.${gi}.items.${ii}.link`, v)
                            }
                            placeholder="https://…"
                          />
                        </div>
                        <ListControls
                          path={`certifications.${gi}.items`}
                          index={ii}
                          total={items.length}
                          label="certificate"
                        />
                      </li>
                    );
                  }

                  return (
                    <li key={ii}>
                      {item.link ? (
                        <a
                          className="cred-item"
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {label}
                          <span className="cred-verify">
                            Verify
                            <span className="sr-only"> {item.name} (opens in a new tab)</span>
                          </span>
                        </a>
                      ) : (
                        <span className="cred-item">{label}</span>
                      )}
                    </li>
                  );
                })}
              </ul>

              {editMode && (
                <>
                  <AddRow
                    path={`certifications.${gi}.items`}
                    template={blankItem}
                    label="Add certificate"
                  />
                  <ListControls
                    path="certifications"
                    index={gi}
                    total={groups.length}
                    label="issuer"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {editMode && (
        <div className="edit-add-block">
          <AddRow path="certifications" template={blankGroup} label="Add issuer" />
        </div>
      )}
    </section>
  );
};

export default Certifications;
