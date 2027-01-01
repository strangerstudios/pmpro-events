/**
 * The Events block.
 *
 * A dynamic block rendered by pmpro_events_render_events(). The sidebar
 * picks the view shown first, whether visitors get a List/Calendar toggle,
 * caps how many events the list shows, and scopes either view to one or more
 * event categories.
 */
( function ( blocks, blockEditor, components, data, element, serverSideRender, i18n ) {
	var el = element.createElement;
	var __ = i18n.__;

	blocks.registerBlockType( 'pmpro-events/events', {
		title: __( 'Events', 'pmpro-events' ),
		description: __(
			'A list or monthly calendar of upcoming events.',
			'pmpro-events'
		),
		icon: 'calendar-alt',
		category: 'pmpro',
		keywords: [
			__( 'events', 'pmpro-events' ),
			__( 'calendar', 'pmpro-events' ),
			__( 'schedule', 'pmpro-events' ),
			__( 'upcoming', 'pmpro-events' ),
		],
		supports: {
			html: false,
		},
		attributes: {
			view: {
				type: 'string',
				default: 'list',
			},
			limit: {
				type: 'number',
				default: 10,
			},
			category: {
				type: 'string',
				default: '',
			},
			showTitle: {
				type: 'boolean',
				default: true,
			},
			title: {
				type: 'string',
				default: '',
			},
			showToggle: {
				type: 'boolean',
				default: true,
			},
			showImages: {
				type: 'boolean',
				default: false,
			},
		},
		edit: function ( props ) {
			var categories = data.useSelect( function ( select ) {
				return select( 'core' ).getEntityRecords( 'taxonomy', 'pmpro_event_category', {
					per_page: -1,
					hide_empty: false,
				} );
			}, [] );

			// Saved as comma-separated term IDs; older blocks may hold slugs.
			var selected = ( props.attributes.category || '' )
				.split( ',' )
				.map( function ( value ) {
					return value.trim();
				} )
				.filter( Boolean );

			var isSelected = function ( term ) {
				return (
					selected.indexOf( String( term.id ) ) !== -1 ||
					selected.indexOf( term.slug ) !== -1
				);
			};

			var findTerm = function ( name ) {
				return ( categories || [] ).find( function ( term ) {
					return term.name === name;
				} );
			};

			var categoryNames = ( categories || [] ).map( function ( term ) {
				return term.name;
			} );

			var selectedNames = ( categories || [] )
				.filter( isSelected )
				.map( function ( term ) {
					return term.name;
				} );

			var setCategories = function ( tokens ) {
				var ids = [];
				tokens.forEach( function ( token ) {
					var term = findTerm( 'string' === typeof token ? token : token.value );
					if ( term && ids.indexOf( term.id ) === -1 ) {
						ids.push( term.id );
					}
				} );
				props.setAttributes( { category: ids.join( ',' ) } );
			};

			var controls = el(
				blockEditor.InspectorControls,
				null,
				el(
					components.PanelBody,
					{ title: __( 'Settings', 'pmpro-events' ) },
					el( components.ToggleControl, {
						label: __( 'Show title', 'pmpro-events' ),
						checked: props.attributes.showTitle,
						onChange: function ( showTitle ) {
							props.setAttributes( { showTitle: showTitle } );
						},
					} ),
					props.attributes.showTitle &&
						el( components.TextControl, {
							label: __( 'Title', 'pmpro-events' ),
							value: props.attributes.title,
							placeholder: __( 'Upcoming Events', 'pmpro-events' ),
							help: __( 'Leave blank for the default title.', 'pmpro-events' ),
							onChange: function ( title ) {
								props.setAttributes( { title: title } );
							},
						} ),
					el( components.SelectControl, {
						label: __( 'Default view', 'pmpro-events' ),
						value: props.attributes.view,
						options: [
							{ label: __( 'List', 'pmpro-events' ), value: 'list' },
							{ label: __( 'Calendar', 'pmpro-events' ), value: 'calendar' },
						],
						onChange: function ( view ) {
							props.setAttributes( { view: view } );
						},
					} ),
					el( components.ToggleControl, {
						label: __( 'Show List/Calendar toggle', 'pmpro-events' ),
						help: __( 'Lets visitors switch views. The view above is shown first.', 'pmpro-events' ),
						checked: props.attributes.showToggle,
						onChange: function ( showToggle ) {
							props.setAttributes( { showToggle: showToggle } );
						},
					} ),
					// The toggle can reveal the list even when the calendar is shown first.
					( 'list' === props.attributes.view || props.attributes.showToggle ) &&
						el( components.RangeControl, {
							label: __( 'Number of events', 'pmpro-events' ),
							min: 1,
							max: 50,
							value: props.attributes.limit,
							onChange: function ( limit ) {
								props.setAttributes( { limit: limit } );
							},
						} ),
					( 'list' === props.attributes.view || props.attributes.showToggle ) &&
						el( components.ToggleControl, {
							label: __( 'Show event images', 'pmpro-events' ),
							help: __( "Shows each event's featured image in the list view.", 'pmpro-events' ),
							checked: props.attributes.showImages,
							onChange: function ( showImages ) {
								props.setAttributes( { showImages: showImages } );
							},
						} ),
					categories &&
						categories.length > 0 &&
						el( components.FormTokenField, {
							label: __( 'Categories', 'pmpro-events' ),
							value: selectedNames,
							suggestions: categoryNames,
							onChange: setCategories,
							__experimentalExpandOnFocus: true,
							// Only existing categories can be added.
							__experimentalValidateInput: function ( name ) {
								return !! findTerm( name );
							},
							help: __( 'Leave empty to show every category.', 'pmpro-events' ),
						} )
				)
			);

			return el(
				'div',
				blockEditor.useBlockProps(),
				controls,
				el(
					components.Disabled,
					null,
					el( serverSideRender, {
						block: 'pmpro-events/events',
						attributes: props.attributes,
					} )
				)
			);
		},
	} );
} )(
	window.wp.blocks,
	window.wp.blockEditor,
	window.wp.components,
	window.wp.data,
	window.wp.element,
	window.wp.serverSideRender,
	window.wp.i18n
);
